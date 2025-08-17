import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClientModule, HttpErrorResponse } from '@angular/common/http';
import { RouterModule, Router } from '@angular/router';
import { OrderService, Order } from '../services/orders.service';
import { Subscription } from 'rxjs';

type DisplayOrder = Order & { productName: string; customerName: string };

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule, RouterModule],
  templateUrl: './order.component.html',
  styleUrls: ['./order.component.scss']
})
export class OrdersComponent implements OnInit, OnDestroy {
  orders: DisplayOrder[] = [];
  filteredOrders: DisplayOrder[] = [];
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
      this.orderService.getOrders().subscribe({
        next: (orders: Order[]) => {
          this.orders = (orders ?? []).map(order => ({
            ...order,
            productName: (order?.cartItems ?? []).map((ci: any) => ci?.name).join(', ') || 'N/A',
            customerName: order?.customerInfo?.name || 'N/A'
          })) as DisplayOrder[];

          this.totalOrders = this.orders.length;
          this.pendingOrders = this.orders.filter(o => o.status?.toLowerCase() === 'pending').length;
          this.shippingOrders = this.orders.filter(o => o.status?.toLowerCase() === 'inprogress').length;
          this.completedOrders = this.orders.filter(o => o.status?.toLowerCase() === 'delivered').length;

          this.filteredOrders = [...this.orders];
          this.isLoading = false;

          console.log('OrdersComponent: Data loaded:', this.orders);
        },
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
        ? order.productName.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
          order.customerName.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
          order.orderId?.toLowerCase().includes(this.searchTerm.toLowerCase())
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
      ProductName: order.productName,
      User: order.customerName,
      TotalAmount: order.amount || 0,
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
    return statusMap[status?.toLowerCase()] || status;
  }

  trackByOrderId(_: number, order: Order): string {
    return order.orderId;
  }
}
