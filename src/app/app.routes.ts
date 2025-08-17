import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';

import { HomeComponent } from './components/user/home/home.component';
import { ProductComponent } from './components/user/product/product.component';
import { ProductDetailComponent } from './components/user/product-detail/product-detail.component';
import { NewsComponent } from './components/user/news/news.component';
import { CartComponent } from './components/user/cart/cart.component';
import { UserLayoutComponent } from './components/user/user-layout.component';
import { LoginComponent } from './components/user/auth/login/login.component';
import { UserInfoComponent } from './components/user/UserInfor/UserInfor.component';



import { AdminLayoutComponent } from './components/admin/admin-layout.component';
import { DashboardComponent } from './components/admin/dasboard/dasboard.component';
import { UsersComponent } from './components/admin/users/users.component';
import { OrdersComponent } from './components/admin/order/order.component';
import { InventoryComponent } from './components/admin/inventory/inventory.component';
import { ProductCategoryComponent } from './components/admin/category/product-category.component';
import { ProductsComponent } from './components/admin/Products/Products.component';
import { FavoriteComponent } from './components/user/favorite/favorite.component';
import { ContactComponent } from './components/user/contact/contact.component';
import { NewsDetailComponent } from './components/user/newsDetail/news-detail.component';
import { CheckoutComponent } from './components/user/checkout/checkout.component';

export const routes: Routes = [
  // Layout cho người dùng
  {
    path: '',
    component: UserLayoutComponent,
    children: [
      { path: 'home', component: HomeComponent },
      { path: 'product', component: ProductComponent },
      { path: 'product-detail/:id', component: ProductDetailComponent },
      { path: 'news', component: NewsComponent },
      { path: 'news-detail/:id', component: NewsDetailComponent },
      { path: 'favorite', component: FavoriteComponent },
      { path: 'cart', component: CartComponent, canActivate: [authGuard]  },
      { path: 'contact', component: ContactComponent },
      { path: 'checkout', component: CheckoutComponent },
      { path: '', redirectTo: 'home', pathMatch: 'full' },
    ]
  },

  // Layout cho admin
  {
    path: 'admin',
    component: AdminLayoutComponent,
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: DashboardComponent },
      { path: 'users', component: UsersComponent },
      { path: 'orders', component: OrdersComponent },
      { path: 'inventory', component: InventoryComponent },
      { path: 'categories', component: ProductCategoryComponent },
      { path: 'products', component: ProductsComponent },
      { path: 'support', component: DashboardComponent },
      { path: '**', redirectTo: 'dashboard' }
    ]
  },

  {
    path: 'user-info',
    component: UserInfoComponent,
    canActivate: [authGuard]
  },

    {
    path: 'login',
    component: LoginComponent,
  }
];
