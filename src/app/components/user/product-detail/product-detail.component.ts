import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { HttpClientModule, HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';

import { ProductService } from '../../../services/product.service';
import { CartService } from '../../../services/cart.service';
import { Product } from '../../../models/product';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    HttpClientModule,
    FormsModule
  ],
  templateUrl: './product-detail.component.html',
  styleUrls: ['./product-detail.component.css']
})
export class ProductDetailComponent implements OnInit {
  product!: Product;
  id!: string;
  relatedProducts: Product[] = [];

  selectedSize: string = '';
  selectedColor: string = '';

  sizes: string[] = [];
  colors: string[] = [];

  quantity: number = 1;

  constructor(
    private productService: ProductService,
    private route: ActivatedRoute,
    private cartService: CartService,
    private http: HttpClient
  ) { }

  ngOnInit() {
    this.route.paramMap.subscribe(params => {
      this.id = params.get('id') || '';
      if (this.id) {
        this.loadProductDetail(this.id);
      }
    });
  }

  loadProductDetail(id: string): void {
    this.productService.getProductDetail(id).subscribe(data => {
      this.product = data as Product;
      if (this.product.describe) {
        this.product.describe = this.product.describe.replace(/\\n/g, '\n');
      }

      try {
        this.colors = Array.isArray(this.product.color)
          ? this.product.color
          : JSON.parse(this.product.color);
      } catch (err) {
        console.warn('⚠ Không parse được màu:', err);
        this.colors = [];
      }

      try {
        this.sizes = Array.isArray(this.product.size)
          ? this.product.size
          : JSON.parse(this.product.size);
      } catch (err) {
        console.warn('⚠ Không parse được size:', err);
        this.sizes = [];
      }

      this.getRelatedProducts();
    });
  }

  blockMinus(event: KeyboardEvent): void {
  if (event.key === '-' || event.key === 'Subtract') {
    event.preventDefault();
  }
}


  addToCart(product: Product): void {
    const token = localStorage.getItem('token');
    if (!token) {
      alert('⚠️ Bạn cần đăng nhập để thêm sản phẩm vào giỏ hàng.');
      window.location.href = '/login';
      return;
    }

    if (!this.selectedColor || !this.selectedSize) {
      alert('⚠️ Vui lòng chọn màu và kích cỡ trước khi thêm vào giỏ.');
      return;
    }

    if (this.quantity < 1) {
      alert('⚠️ Số lượng phải lớn hơn 0.');
      return;
    }

    const productWithOptions = {
      ...product,
      selectedSize: this.selectedSize,
      selectedColor: this.selectedColor,
      quantity: this.quantity
    };

    this.cartService.addToCart(productWithOptions);
    alert(`✔️ Đã thêm "${product.name}" (Size: ${this.selectedSize}, Màu: ${this.selectedColor}) vào giỏ hàng!`);
  }

  muaNgay(product: Product): void {
    const token = localStorage.getItem('token');
    if (!token) {
      alert('⚠️ Bạn cần đăng nhập để mua hàng.');
      window.location.href = '/login';
      return;
    }

    if (!product.price || isNaN(+product.price)) {
      alert('❌ Sản phẩm chưa có giá. Không thể thanh toán.');
      return;
    }

    if (this.quantity < 1) {
      alert('⚠️ Số lượng phải lớn hơn 0.');
      return;
    }

    const body = {
      amount: product.price,
      redirectUrl: 'http://localhost:4200/thank-you'
    };

    this.http.post<any>('https://backend-funsport-6e9i.onrender.com/payment', body).subscribe(
      res => {
        if (res?.payUrl) {
          window.location.href = res.payUrl;
        } else {
          alert('❌ Không lấy được link thanh toán MoMo.');
        }
      },
      err => {
        console.error(err);
        alert('❌ Có lỗi xảy ra khi tạo thanh toán.');
      }
    );
  }

  getRelatedProducts(): void {
    if (!this.product?.category) return;

    const url = `https://backend-funsport-6e9i.onrender.com/v1/product/random/products?limit=4&exclude=${this.product._id}&category=${this.product.category}`;

    this.http.get<Product[]>(url).subscribe(
      data => {
        this.relatedProducts = data.filter(p => p._id !== this.product._id);
      },
      err => {
        console.error('Không lấy được sản phẩm gợi ý:', err);
      }
    );
  }

  selectSize(size: string): void {
    this.selectedSize = size;
  }

  selectColor(color: string): void {
    this.selectedColor = color;
  }
}
