// orders.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Product } from './Products.service';
import { User } from './users.service';

export interface Order {
  orderId: string;
  cartItems: { name: string; price: number; quantity: number }[];
  customerInfo: {
    [x: string]: string; fullName: string; phone: string; email: string
  };
  amount: number;
  payment: string;
  status: string;
  createdAt: string;
  selected?: boolean;

  // ===== Các trường bổ sung để tránh lỗi TypeScript =====
  productId?: string | Product;    // Có thể là ID hoặc object Product
  userId?: string | User;          // Có thể là ID hoặc object User
  totalAmount?: number;            // Tổng tiền
  category?: string;               // Danh mục sản phẩm
  productName?: string;            // Tên sản phẩm (dùng khi export)
  customerName?: string;           // Tên khách hàng (dùng khi export)
}

// Interface mở rộng cho dữ liệu export CSV / bảng
export interface OrderWithExtra extends Order {
  productName: string;
  customerName: string;
}

export interface RevenueByCategory {
  categoryName: string;
  totalRevenue: number;
  totalOrders: number;
}

export interface RevenueByDate {
  date: string;
  totalRevenue: number;
}

@Injectable({ providedIn: 'root' })
export class OrderService {
  private apiUrl = 'https://backend-funsport-6e9i.onrender.com/v1/orders';

  constructor(private http: HttpClient) {}

  getRevenueByCategory(): Observable<RevenueByCategory[]> {
    return this.http.get<RevenueByCategory[]>(`${this.apiUrl}/revenue-by-category`);
  }

  getRevenueByDate(): Observable<RevenueByDate[]> {
    return this.http.get<RevenueByDate[]>(`${this.apiUrl}/revenue-by-date`);
  }

  getOrders(): Observable<Order[]> {
    return this.http.get<Order[]>(this.apiUrl);
  }

  getOrderById(orderId: string): Observable<Order> {
    return this.http.get<Order>(`${this.apiUrl}/${orderId}`);
  }

  updateOrder(orderId: string, data: Partial<Order>): Observable<Order> {
    return this.http.put<Order>(`${this.apiUrl}/${orderId}`, data);
  }

  deleteOrder(orderId: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${orderId}`);
  }

  toggleOrderLock(orderId: string): Observable<Order> {
    return this.http.patch<Order>(`${this.apiUrl}/${orderId}/lock`, {});
  }
}
