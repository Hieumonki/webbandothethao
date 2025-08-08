import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, forkJoin, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
// @ts-ignore
import { CategoryService, Category } from './product-category.service';

export interface Product {
  _id: string;
  productName: string;
  category: string; // ID của danh mục
  categoryName?: string; // Tên danh mục
  quantity: number;
  price: number;
  minStock: number;
}

export interface Order {
  _id: string;
  orderId: string;
  productName: string;
  category?: string; // ID của danh mục (tùy chọn)
  categoryName?: string; // Tên danh mục
  price: number;
  payment: 'Paid' | 'Pending';
  status: 'inprogress' | 'delivered' | 'return';
  createdAt?: string;
}

@Injectable({
  providedIn: 'root'
})
export class InventoryService {
  private apiUrl = 'https://backend-funsport-6e9i.onrender.com/v1';

  constructor(private http: HttpClient, private categoryService: CategoryService) {}

  getProducts(): Observable<Product[]> {
    return forkJoin([
      this.http.get<Product[]>(`${this.apiUrl}/products`).pipe(catchError(() => of([]))),
      this.categoryService.getCategories().pipe(catchError(() => of([])))
    ]).pipe(
      map(([products, categories]) => {
        console.log('Products:', products);
        console.log('Categories:', categories);
        return products.map(product => ({
          ...product,
          categoryName: categories.find(c => c._id === product.category)?.name || 'Không xác định'
        }));
      })
    );
  }

  addProduct(product: Product): Observable<Product> {
    return this.http.post<Product>(`${this.apiUrl}/products`, product).pipe(
      map(product => ({
        ...product,
        categoryName: '' // Sẽ được cập nhật khi lấy lại danh sách
      }))
    );
  }

  updateProduct(id: string, product: Product): Observable<Product> {
    return this.http.put<Product>(`${this.apiUrl}/products/${id}`, product).pipe(
      map(product => ({
        ...product,
        categoryName: '' // Sẽ được cập nhật khi lấy lại danh sách
      }))
    );
  }

  getOrders(): Observable<Order[]> {
    return forkJoin([
      this.http.get<Order[]>(`${this.apiUrl}/orders`).pipe(catchError(() => of([]))),
      this.categoryService.getCategories().pipe(catchError(() => of([]))),
      this.getProducts().pipe(catchError(() => of([])))
    ]).pipe(
      map(([orders, categories, products]) => {
        console.log('Orders:', orders);
        console.log('Categories:', categories);
        console.log('Products:', products);
        return orders.map(order => {
          const product = products.find(p => p.productName.toLowerCase() === order.productName.toLowerCase());
          const categoryId = order.category || (product ? product.category : undefined);
          console.log(`Order: ${order.orderId}, Product: ${product?.productName}, CategoryId: ${categoryId}`);
          return {
            ...order,
            category: categoryId,
            categoryName: categoryId ? (categories.find(c => c._id === categoryId)?.name || 'Không xác định') : 'Không xác định'
          };
        });
      })
    );
  }

  deleteOrder(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/orders/${id}`);
  }
}
