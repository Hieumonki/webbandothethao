import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClientModule, HttpErrorResponse } from '@angular/common/http';
import { RouterModule, Router } from '@angular/router';
import { OrderService, Order } from '../services/orders.service';
import { ProductsService, Product } from '../services/Products.service';
import { UsersService, User } from '../services/users.service';
import { Subscription, forkJoin, of } from 'rxjs';
import { switchMap } from 'rxjs/operators';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule, RouterModule],
  templateUrl: './order.component.html',
  styleUrls: ['./order.component.css']
})
export class OrdersComponent implements OnInit, OnDestroy {
  orders: Order[] = [];
  filteredOrders: Order[] = [];
  searchTerm: string = '';
  statusFilter: string = '';
  startDate: string = '';
  endDate: string = '';
  totalOrders: number = 0;
  pendingOrders: number = 0;
  shippingOrders: number = 0;
  completedOrders: number = 0;
  isLoading: boolean = true;
  errorMessage: string = '';
  sidebarToggle: boolean = false;

  private subscriptions: Subscription = new Subscription();

  constructor(
    private orderService: OrderService,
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

          return forkJoin({ products: products$, users: users$ }).pipe(
            switchMap(({ products, users }: { products: Product[], users: User[] }) => {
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

              this.totalOrders = this.orders.length;
              this.pendingOrders = this.orders.filter(o => o.status === 'pending').length;
              this.shippingOrders = this.orders.filter(o => o.status === 'inprogress').length;
              this.completedOrders = this.orders.filter(o => o.status === 'delivered').length;

              this.filteredOrders = [...this.orders];
              this.isLoading = false;
              console.log('OrdersComponent: Data loaded:', { orders: this.orders });
              return of(this.orders);
            })
          );
        })
      ).subscribe({
        error: (err: HttpErrorResponse) => {
          console.error('OrdersComponent: Error loading data:', err);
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

      const orderDate = new Date(order.createdAt);
      const matchesStartDate = this.startDate
        ? orderDate >= new Date(this.startDate)
        : true;
      const matchesEndDate = this.endDate
        ? orderDate <= new Date(this.endDate)
        : true;

      return matchesSearch && matchesStatus && matchesStartDate && matchesEndDate;
    });
  }

  resetFilters(): void {
    this.searchTerm = '';
    this.statusFilter = '';
    this.startDate = '';
    this.endDate = '';
    this.applyFilters();
  }

  exportData(): void {
    const csv = this.filteredOrders.map(order => ({
      OrderID: order.orderId,
      ProductName: typeof order.productId !== 'string' ? order.productId?.name || 'N/A' : 'N/A',
      User: typeof order.userId !== 'string' ? order.userId?.name || 'N/A' : 'N/A',
      TotalAmount: order.totalAmount || 0,
      Payment: order.payment || 'N/A',
      Status: this.translateStatus(order.status),
      CreatedAt: new Date(order.createdAt).toLocaleDateString('en-US')
    }));

    const csvContent = [
      'OrderID,ProductName,User,TotalAmount,Payment,Status,CreatedAt',
      ...csv.map(row => Object.values(row).map(v => `"${v}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'orders.csv';
    link.click();
  }

  openSettings(): void {
    alert('Settings chưa được triển khai.');
  }

  editOrder(order: Order): void {
    this.router.navigate(['/orders/edit'], { queryParams: { orderId: order.orderId } });
  }

  deleteOrder(order: Order): void {
    if (confirm(`Bạn có chắc muốn xóa đơn hàng ${order.orderId}?`)) {
      this.subscriptions.add(
        this.orderService.deleteOrder(order.orderId).subscribe({
          next: () => {
            this.orders = this.orders.filter(o => o.orderId !== order.orderId);
            this.applyFilters();
            console.log(`OrdersComponent: Deleted order ${order.orderId}`);
          },
          error: (err: HttpErrorResponse) => {
            console.error('OrdersComponent: Error deleting order:', err);
            this.errorMessage = 'Lỗi khi xóa đơn hàng';
          }
        })
      );
    }
  }

  translateStatus(status: string): string {
    const statusMap: { [key: string]: string } = {
      pending: 'Chờ xử lý',
      inprogress: 'Đang xử lý',
      delivered: 'Hoàn thành',
      return: 'Đã hủy'
    };
    return statusMap[status] || status;
  }

  trackByOrderId(_: number, order: Order): string {
    return order.orderId;
  }
}
