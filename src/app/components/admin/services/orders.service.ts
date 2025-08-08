// orders.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Product } from './Products.service'; // Import Product
import { User } from './users.service'; // Import User

export interface Order {
  orderId: string;
  productId: string | Product; // Hỗ trợ cả _id và đối tượng
  userId: string | User; // Hỗ trợ cả _id và đối tượng
  totalAmount: number;
  payment: string;
  status: string;
  category?: string;
  createdAt: string;
  selected?: boolean;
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
