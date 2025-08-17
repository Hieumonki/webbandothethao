import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import Swal from 'sweetalert2';
import { OrderService } from '../../../services/order.service';

@Component({
  selector: 'app-checkout',
  templateUrl: './checkout.component.html',
  styleUrls: ['./checkout.component.scss'],
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule]
})
export class CheckoutComponent implements OnInit {
  cartItems: any[] = [];
  total: number = 0;
  checkoutForm!: FormGroup;

  constructor(
    private router: Router,
    private fb: FormBuilder,
    private orderService: OrderService
  ) { }

  ngOnInit(): void {
    const cart = localStorage.getItem('checkoutCart');
    if (cart) {
      this.cartItems = JSON.parse(cart);
      this.total = this.cartItems.reduce((sum, item) => {
        const price = item.price || item.product?.price || 0;
        return sum + price * (item.quantity || 1);
      }, 0);
    }

    this.checkoutForm = this.fb.group({
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', Validators.required],
      address: ['', Validators.required]
    });
  }

  payWithMoMo(): void {
    this.checkoutForm.markAllAsTouched();

    if (this.checkoutForm.invalid) {
      Swal.fire({
        icon: 'warning',
        title: 'Thiếu thông tin liên hệ',
        text: 'Vui lòng nhập đầy đủ thông tin trước khi thanh toán.',
        confirmButtonText: 'OK'
      });
      return;
    }
    const userId = localStorage.getItem('userId');
    const orderData = {
      userId,
      cartItems: this.cartItems.map((item, index) => ({
        productId: item.product?._id || item.productId || `temp-${index}`,
        quantity: item.quantity || 1
      })),
      customerInfo: {
        fullName: this.checkoutForm.value.name,
        email: this.checkoutForm.value.email,
        phone: this.checkoutForm.value.phone,
        address: this.checkoutForm.value.address
      },
      amount: this.total,
      payment: 'momo'
    };

    this.orderService.createOrderWithMoMo(orderData).subscribe({
      next: (res) => {
        if (res?.payUrl) {
          window.location.href = res.payUrl;
        } else {
          Swal.fire('Thành công', 'Đơn hàng đã được tạo', 'success');
          this.router.navigate(['/home']);
        }
      },
      error: (err) => {
        console.error('Lỗi khi tạo đơn hàng MoMo:', err);
        Swal.fire('Lỗi', 'Không thể tạo đơn hàng', 'error');
      }
    });
  }
}
