import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UserService } from '../../../services/user.service';
import { OrderService } from '../../../services/order.service';
import { FavoriteService } from '../../../services/favorite.service';
import { User } from '../../../models/user';
import { Order } from '../../../models/order';
import { Product } from '../../../models/product';

@Component({
  selector: 'app-user-info',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './UserInfor.component.html',
  styleUrls: ['./UserInfor.component.scss']
})
export class UserInfoComponent implements OnInit {
  user!: User;
  orders: Order[] = [];
  favorites: Product[] = [];

  activeTab: string = 'orders';
  newPassword: string = '';

  constructor(
    private userService: UserService,
    private orderService: OrderService,
    private favoriteService: FavoriteService
  ) {}

  ngOnInit(): void {
    this.loadUser();
    this.loadOrders();
    this.loadFavorites();
  }

  setActiveTab(tab: string) {
    this.activeTab = tab;
  }

  // ===== User =====
  loadUser() {
    this.userService.getUserInfo().subscribe(res => this.user = res);
  }

  updateProfile() {
    // chỉ gửi field cần thiết, tránh gửi _id, role, createdAt...
    const updateData = {
      name: this.user.fullName,
      email: this.user.email,
      phone: this.user.phone,
      address: this.user.address
    };

    this.userService.updateProfile(updateData).subscribe(res => {
      this.user = res;
      alert('Cập nhật thông tin thành công');
    });
  }

 changePassword() {
  if (!this.newPassword) return;
  this.userService.changePassword(this.newPassword).subscribe(() => {
    alert('Đổi mật khẩu thành công');
    this.newPassword = '';
  });
}


  // ===== Orders =====
  loadOrders() {
    this.orderService.getMyOrders().subscribe(res => this.orders = res);
  }

  cancelOrder(orderId: string) {
    this.orderService.cancelOrder(orderId).subscribe({
      next: () => {
        alert('Huỷ đơn thành công');
        this.loadOrders(); // load lại danh sách đơn hàng
      },
      error: (err) => {
        console.error(err);
        alert('Huỷ đơn thất bại');
      }
    });
  }

  // ===== Favorites =====
  loadFavorites() {
    this.favoriteService.getFavorites().subscribe(res => this.favorites = res);
  }

  removeFavorite(id: string) {
    this.favoriteService.removeFavorite(id).subscribe(() => {
      this.favorites = this.favorites.filter(p => p._id !== id);
    });
  }
}
