import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FavoriteService } from '../../../services/favorite.service';
import { Product } from '../../../models/product';

@Component({
  selector: 'app-favorite',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './favorite.component.html',
  styleUrls: ['./favorite.component.css']
})
export class FavoriteComponent {
  favorites: Product[] = [];

  constructor(private favoriteService: FavoriteService) {}

  ngOnInit(): void {
    // chỉ cần subscribe 1 lần
    this.favoriteService.favorites$.subscribe((data: Product[]) => {
      this.favorites = data;
    });
  }

  removeFromFavorites(productId: string): void {
    this.favoriteService.removeFavorite(productId);
    // không cần gọi getFavorites() nữa
  }
}
