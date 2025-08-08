import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClientModule, HttpErrorResponse } from '@angular/common/http';
import { NgApexchartsModule } from 'ng-apexcharts';
import { RouterModule, Router } from '@angular/router';
import { OrderService, Order, RevenueByCategory } from '../services/orders.service';
import { StatsService, Stats } from '../services/stats.service';
import { ProductsService, Product } from '../services/Products.service';
import { UsersService, User } from '../services/users.service';
import { Subscription, forkJoin, of } from 'rxjs';
import { switchMap } from 'rxjs/operators';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule, NgApexchartsModule, RouterModule],
  templateUrl: './dasboard.component.html',
  styleUrls: ['./dasboard.component.css']
})
export class DashboardComponent implements OnInit, OnDestroy {
  orders: Order[] = [];
  filteredOrders: Order[] = [];
  recentOrders: Order[] = [];
  searchTerm: string = '';
  statusFilter: string = '';
  totalRevenue: number = 0;
  revenueGrowth: number = 0;
  totalInventory: number = 0;
  orderGrowth: number = 0;
  totalOrders: number = 0;
  percentageSold: number = 0;
  isChartDataLoaded: boolean = false;
  isLoading: boolean = true;
  errorMessage: string = '';

  chartOptions: any = {
    series: [{
      name: 'Doanh thu',
      data: []
    }],
    chart: {
      type: 'line',
      height: 350
    },
    xaxis: {
      categories: []
    },
    title: {
      text: 'Doanh Thu Theo Ngày',
      align: 'left'
    },
    tooltip: {
      enabled: true
    },
    legend: {
      position: 'bottom'
    }
  };

  private subscriptions: Subscription = new Subscription();

  constructor(
    private orderService: OrderService,
    private statsService: StatsService,
    private productsService: ProductsService,
    private usersService: UsersService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadData();
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  loadData(): void {
    this.isLoading = true;
    this.subscriptions.add(
      this.orderService.getOrders().pipe(
        switchMap((orders: Order[]) => {
          const mappedOrders = orders.map(order => ({
            ...order,
            selected: false
          }));

          const productIds = [...new Set(mappedOrders
            .filter(o => typeof o.productId === 'string')
            .map(o => o.productId as string))];
          const userIds = [...new Set(mappedOrders
            .filter(o => typeof o.userId === 'string')
            .map(o => o.userId as string))];

          const products$ = productIds.length
            ? forkJoin(productIds.map(id => this.productsService.getProductById(id)))
            : of([]);
          const users$ = userIds.length
            ? forkJoin(userIds.map(id => this.usersService.getUserById(id)))
            : of([]);

          return forkJoin({ products: products$, users: users$, stats: this.statsService.getStats() }).pipe(
            switchMap(({ products, users, stats }: { products: Product[], users: User[], stats: Stats }) => {
              const productMap = new Map<string, Product>(
                products.map(p => [p._id, p])
              );
              const userMap = new Map<string, User>(
                users.map(u => [u._id, u])
              );

              this.orders = mappedOrders.map(order => ({
                ...order,
                productId: typeof order.productId === 'string'
                  ? productMap.get(order.productId) || {
                      _id: order.productId,
                      name: 'N/A',
                      price: 0,
                      category: 'N/A',
                      image: [],
                      quantity: 0,
                      minStock: 0
                    }
                  : order.productId,
                userId: typeof order.userId === 'string'
                  ? userMap.get(order.userId) || {
                      _id: order.userId,
                      name: 'N/A',
                      email: '',
                      status: 'pending',
                      spamCount: 0,
                      cancellationCount: 0,
                      ghostingCount: 0,
                      orderCount: 0,
                      returnCount: 0,
                      selected: false
                    }
                  : order.userId
              }));

              this.filteredOrders = [...this.orders];
              this.recentOrders = [...this.orders]
                .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                .slice(0, 5);

              this.totalOrders = this.orders.length;
              this.totalRevenue = stats.totalRevenue || 0;
              this.revenueGrowth = stats.revenueGrowth || 0;
              this.totalInventory = stats.totalInventory || 0;
              this.orderGrowth = stats.orderGrowth || 0;
              this.percentageSold = stats.percentageSold || 0;

              this.updateChart(
                (stats.revenueByCategory || []).map((item: any) => ({
                  categoryName: item.categoryName,
                  totalRevenue: item.totalRevenue,
                  totalOrders: item.totalOrders ?? 0
                }))
              );
              this.isChartDataLoaded = true;
              this.isLoading = false;
              console.log('DashboardComponent: Data loaded:', { orders: this.orders, stats });
              return of(this.orders);
            })
          );
        })
      ).subscribe({
        error: (err: HttpErrorResponse) => {
          console.error('DashboardComponent: Error loading data:', err);
          this.errorMessage = 'Lỗi khi tải dữ liệu';
          this.isLoading = false;
        }
      })
    );
  }

  applyFilters(): void {
    this.filteredOrders = this.orders.filter(order => {
      const matchesSearch = this.searchTerm
        ? (typeof order.productId !== 'string' && order.productId?.name.toLowerCase().includes(this.searchTerm.toLowerCase())) ||
          (typeof order.userId !== 'string' && order.userId?.name.toLowerCase().includes(this.searchTerm.toLowerCase())) ||
          order.orderId.toLowerCase().includes(this.searchTerm.toLowerCase())
        : true;

      const matchesStatus = this.statusFilter
        ? order.status === this.statusFilter
        : true;

      return matchesSearch && matchesStatus;
    });
  }

  resetFilters(): void {
    this.searchTerm = '';
    this.statusFilter = '';
    this.applyFilters();
  }

  updateChart(data: RevenueByCategory[]): void {
    const categories = data.map(item => item.categoryName);
    const revenues = data.map(item => item.totalRevenue);

    this.chartOptions = {
      ...this.chartOptions,
      xaxis: { categories },
      series: [{
        name: 'Doanh thu',
        data: revenues
      }]
    };
  }

  exportData(): void {
    const csv = this.filteredOrders.map(order => ({
      OrderID: order.orderId,
      ProductName: typeof order.productId !== 'string' ? order.productId?.name || 'N/A' : 'N/A',
      User: typeof order.userId !== 'string' ? order.userId?.name || 'N/A' : 'N/A',
      TotalAmount: order.totalAmount || 0,
      Payment: order.payment,
      Status: this.translateStatus(order.status),
      Category: order.category || 'N/A',
      CreatedAt: new Date(order.createdAt).toLocaleDateString('vi-VN')
    }));

    const csvContent = [
      'OrderID,ProductName,User,TotalAmount,Payment,Status,Category,CreatedAt',
      ...csv.map(row => Object.values(row).map(v => `"${v}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'dashboard_orders.csv';
    link.click();
  }

  openSettings(): void {
    alert('Cài đặt chưa được triển khai.');
  }

  generateReport(): void {
    alert('Tạo báo cáo chưa được triển khai.');
  }

  viewOrderDetails(order: Order): void {
    this.router.navigate(['/orders'], { queryParams: { orderId: order.orderId } });
  }

  translateStatus(status: string): string {
    const statusMap: { [key: string]: string } = {
      delivered: 'Đã Giao',
      inprogress: 'Đang Xử Lý',
      return: 'Trả Hàng',
      locked: 'Bị Khóa'
    };
    return statusMap[status] || status;
  }

  trackByOrderId(_: number, order: Order): string {
    return order.orderId;
  }
}
