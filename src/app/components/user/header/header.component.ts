import { Component, OnInit } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from './../../../services/auth.service';
import { CategoryService } from '../../../services/category.service';
import { CartService } from '../../../services/cart.service';
import { Category } from '../../../models/category';
import { FavoriteService } from '../../../services/favorite.service';

@Component({
  selector: 'app-header',
  standalone: true,
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss'], // ✅ sửa thành styleUrls
  imports: [RouterModule, FormsModule, CommonModule]
})
export class HeaderComponent implements OnInit {
  keyword: string = '';
  categories: Category[] = [];
  selectedCategory: string | null = null;
  isADM: boolean = false;
  isLogin: boolean = false;
  cartQuantity: number = 0;
  favoriteCount: number = 0;

  constructor(
    private categoryService: CategoryService,
    private router: Router,
    private authService: AuthService,
    private cartService: CartService,
    private favoriteService: FavoriteService
  ) {}

  ngOnInit(): void {
    // ✅ check login/admin
    this.isADM = this.authService.checkAdmin();
    this.isLogin = this.authService.checkLogin();

    // ✅ load categories
    this.categoryService.getAll().subscribe(data => {
      this.categories = data as Category[];
    });

    // ✅ lắng nghe số lượng giỏ hàng
    this.cartService.cartCount$.subscribe(count => {
      this.cartQuantity = count;
    });

    // ✅ lắng nghe danh sách yêu thích qua getFavorites()
    this.favoriteService.getFavorites().subscribe(favorites => {
      this.favoriteCount = favorites.length;
    });
  }

  onSeach() {
    if (this.keyword.trim().length < 3) {
      alert('Hãy nhập ít nhất 3 ký tự');
      return;
    }

    const queryParams: any = {
      keyword: this.keyword,
    };

    if (this.selectedCategory) {
      queryParams.category = this.selectedCategory;
    }

    this.router.navigate(['/product'], { queryParams });
  }

  onAccountAction(event: Event) {
    const value = (event.target as HTMLSelectElement).value;
    if (value === 'logout') {
      this.onLogout();
    } else {
      this.router.navigate([value]);
    }
  }

  onLogout() {
    localStorage.clear();
    location.assign('/');
  }
}
