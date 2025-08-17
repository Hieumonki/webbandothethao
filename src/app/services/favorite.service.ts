import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { Product } from '../models/product';

@Injectable({
  providedIn: 'root',
})
export class FavoriteService {
  private favoritesSubject = new BehaviorSubject<Product[]>([]);
  favorites$ = this.favoritesSubject.asObservable();

  constructor() {}

  /** Lấy danh sách sản phẩm yêu thích */
  getFavorites(): Observable<Product[]> {
    return this.favorites$;
  }

  /** Thêm sản phẩm vào danh sách yêu thích */
  addFavorite(product: Product): Observable<void> {
    const current = this.favoritesSubject.value;
    if (!current.find((p) => p._id === product._id)) {
      this.favoritesSubject.next([...current, product]);
    }
    return of(void 0); // trả về observable để subscribe
  }

  /** Xóa sản phẩm khỏi danh sách yêu thích */
  removeFavorite(productId: string): Observable<void> {
    const updated = this.favoritesSubject.value.filter(
      (p) => p._id !== productId
    );
    this.favoritesSubject.next(updated);
    return of(void 0); // ✅ để component gọi subscribe không bị lỗi
  }

  /** Toggle thêm / xóa sản phẩm yêu thích */
  toggleFavorite(product: Product): Observable<void> {
    const current = this.favoritesSubject.value;
    if (current.find((p) => p._id === product._id)) {
      return this.removeFavorite(product._id);
    } else {
      return this.addFavorite(product);
    }
  }

  /** Kiểm tra sản phẩm có trong danh sách yêu thích không */
  isFavorite(productId: string): boolean {
    return this.favoritesSubject.value.some((p) => p._id === productId);
  }

  /** Lấy tổng số sản phẩm yêu thích */
  getCount(): number {
    return this.favoritesSubject.value.length;
  }
}
