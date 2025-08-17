


import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Order } from '../models/order';

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  private apiUrl = 'https://backend-funsport-6e9i.onrender.com/v1/orders';

  constructor(private http: HttpClient) {}

  // Lấy tất cả đơn hàng của user hiện tại
  getMyOrders(): Observable<Order[]> {
    return this.http.get<Order[]>(`${this.apiUrl}/my`);
  }

  // Lấy chi tiết đơn hàng của user
  getOrderById(id: string): Observable<Order> {
    return this.http.get<Order>(`${this.apiUrl}/${id}`);
  }

  // Hủy đơn bằng id
  cancelOrder(id: string): Observable<any> {
    return this.http.patch(`${this.apiUrl}/${id}/cancel`, {});
  }

  // Hủy đơn bằng code (nếu dùng)
  cancelOrderByCode(orderId: string): Observable<any> {
    return this.http.patch(`${this.apiUrl}/code/${orderId}/cancel`, {});
  }

  createOrderWithMoMo(orderData: any): Observable<any> {
  return this.http.post(`${this.apiUrl}`, orderData); // route MoMo POST /
}

}
