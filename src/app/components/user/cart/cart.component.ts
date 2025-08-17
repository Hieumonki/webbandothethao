import { Component, OnInit } from '@angular/core';
import { CartService } from '../../../services/cart.service';
import { CartItem } from '../../../models/cart-item.model';
import { Product } from '../../../models/product';
import { CommonModule, DecimalPipe, NgForOf, NgIf } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

@Component({
  selector: 'app-cart',
  standalone: true,
  templateUrl: './cart.component.html',
  styleUrls: ['./cart.component.css'],
  imports: [CommonModule, NgIf, NgForOf, DecimalPipe]
})
export class CartComponent implements OnInit {
  cartItems: CartItem[] = [];

  constructor(
    private cartService: CartService,
    private http: HttpClient,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.cartItems = this.cartService.getItems();
    console.log('🛒 Cart:', this.cartItems);
    localStorage.removeItem('checkoutCart');
  }

  removeItem(productId: string): void {
    this.cartService.removeOne(productId);
    this.cartItems = this.cartService.getItems();
  }

  removeAll(productId: string): void {
    this.cartService.removeAllById(productId);
    this.cartItems = this.cartService.getItems();
  }

  increase(product: Product): void {
    this.cartService.addToCart({
      ...product,
      selectedSize: product.selectedSize,
      selectedColor: product.selectedColor,
      quantity: 1
    });
    this.cartItems = this.cartService.getItems();
  }

  decrease(productId: string): void {
    this.removeItem(productId);
  }

  getTotal(): number {
    return this.cartService.getTotal();
  }

  checkout(): void {
    const total = this.getTotal();

    if (total === 0) {
      alert('❌ Giỏ hàng trống!');
      return;
    }

    // Lưu giỏ hàng tạm vào localStorage để Checkout page dùng
    localStorage.setItem('checkoutCart', JSON.stringify(this.cartItems));

    // Điều hướng sang trang thanh toán
    this.router.navigate(['/checkout']);
  }
}
