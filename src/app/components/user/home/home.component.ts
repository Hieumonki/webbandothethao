import { NewsService } from './../../../services/news.service';
import { Component, OnInit, OnDestroy } from "@angular/core";
import { RouterModule, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';
import { Product } from "../../../models/product";
import { ProductSell } from "../../../models/productsell";
import { ProductService } from "../../../services/product.service";
import { ProductServiceSell } from "../../../services/productsell.service";
import { CartService } from '../../../services/cart.service';
import { FavoriteService } from '../../../services/favorite.service';
import { BestSeller } from "../../../models/bestseller";
import { BestSellerService } from "../../../services/bestseller.service";

@Component({
  selector: 'app-home',
  standalone: true,
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss'],
  imports: [RouterModule, FormsModule, CommonModule]
})
export class HomeComponent implements OnInit, OnDestroy {
  products: Product[] = [];
  productsell: ProductSell[] = [];
  bestsellerProducts: BestSeller[] = [];
  tabProducts: any[] = [];
  selectedTab: string = 'all';
  loading = false;
  productTitle = 'SẢN PHẨM';

  currentBannerIndex = 0;
  bannerIntervalId: any;
  newsIntervalId: any;

  autoSlideInterval: any;

  newsList: any[] = [];
  visibleNews: any[] = [];
  currentNewsIndex = 0;
  newsPerPage =4;

  bannerImages: string[] = [
    '/assets/img/1.png',
    '/assets/img/2.png',
    '/assets/img/banner.png',
    '/assets/img/funsport.png',
  ];

  authMessage: string | null = null;

  constructor(
    private productService: ProductService,
    private productsellService: ProductServiceSell,
    private cartService: CartService,
    private favoriteService: FavoriteService,
    private bestSellerService: BestSellerService,
    private newsService: NewsService,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      if (params['message'] === 'auth_required') {
        this.authMessage = '❌ Bạn cần đăng nhập để sử dụng chức năng này';
        setTimeout(() => (this.authMessage = null), 3000);
      }
    });

    this.loadAllProducts();
    this.loadNews();
    this.startBannerSlideshow();
  }

  ngOnDestroy(): void {
    if (this.bannerIntervalId) clearInterval(this.bannerIntervalId);
    if (this.newsIntervalId) clearInterval(this.newsIntervalId);
  }

  // Banner
  startBannerSlideshow(): void {
    this.bannerIntervalId = setInterval(() => this.nextBanner(), 5000);
  }
  nextBanner(): void {
    this.currentBannerIndex = (this.currentBannerIndex + 1) % this.bannerImages.length;
    this.resetBannerTimer();
  }
  prevBanner(): void {
    this.currentBannerIndex =
      this.currentBannerIndex === 0 ? this.bannerImages.length - 1 : this.currentBannerIndex - 1;
    this.resetBannerTimer();
  }
  goToBanner(index: number): void {
    this.currentBannerIndex = index;
    this.resetBannerTimer();
  }
  resetBannerTimer(): void {
    if (this.bannerIntervalId) clearInterval(this.bannerIntervalId);
    this.startBannerSlideshow();
  }
  stopBannerSlideshow(): void {
    if (this.bannerIntervalId) {
      clearInterval(this.bannerIntervalId);
      this.bannerIntervalId = null;
    }
  }
  resumeBannerSlideshow(): void {
    if (!this.bannerIntervalId) this.startBannerSlideshow();
  }

  // News
  loadNews(): void {
    this.newsService.getAllNews().subscribe(data => {
      this.newsList = data;
      this.updateVisibleNews();
      this.startNewsAutoSlide();
    });
  }
  updateVisibleNews(): void {
    this.visibleNews = this.newsList.slice(this.currentNewsIndex, this.currentNewsIndex + this.newsPerPage);
  }
  nextNews(): void {
    this.currentNewsIndex = (this.currentNewsIndex + this.newsPerPage) % this.newsList.length;
    this.updateVisibleNews();
  }
  prevNews(): void {
    this.currentNewsIndex =
      this.currentNewsIndex - this.newsPerPage < 0
        ? Math.max(0, this.newsList.length - this.newsPerPage)
        : this.currentNewsIndex - this.newsPerPage;
    this.updateVisibleNews();
  }
  startNewsAutoSlide(): void {
    if (this.newsIntervalId) clearInterval(this.newsIntervalId);
    this.newsIntervalId = setInterval(() => this.nextNews(), 5000);
  }

  // Products
  loadAllProducts(): void {
    this.selectedTab = 'all';
    this.loading = true;
    this.productTitle = 'SẢN PHẨM';
    this.productService.getAll().subscribe(data => {
      this.products = data.slice(0, 12);
      this.tabProducts = this.products;
      this.loading = false;
    });
  }
  loadSaleProducts(): void {
    this.selectedTab = 'sale';
    this.productTitle = 'SẢN PHẨM GIẢM GIÁ';
    this.loading = true;
    this.productsellService.getAll().subscribe(data => {
      this.productsell = data.slice(0, 12);
      this.tabProducts = this.productsell;
      this.loading = false;
    });
  }
  loadBestsellerProducts(): void {
    this.selectedTab = 'bestseller';
    this.productTitle = 'SẢN PHẨM BÁN CHẠY';
    this.loading = true;
    this.bestSellerService.getAll().subscribe(data => {
      this.bestsellerProducts = data.slice(0, 12);
      this.tabProducts = this.bestsellerProducts;
      this.loading = false;
    });
  }

  get filteredProducts(): any[] {
    return this.tabProducts;
  }

  // Cart & Favorite
  addToCart(product: any): void {
    this.cartService.addToCart(product);
    alert(`✔️ Đã thêm "${product.name}" vào giỏ hàng!`);
  }
  toggleFavorite(product: Product): void {
    this.favoriteService.toggleFavorite(product);
  }
  isFavorite(product: Product): boolean {
    return this.favoriteService.isFavorite(product._id);
  }
}
