import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { NewsService } from '../../../services/news.service';

@Component({
  selector: 'app-news-detail',
  templateUrl: './newsDetail.component.html',
  styleUrls: ['./newsDetail.component.css']
})
export class NewsDetailComponent implements OnInit {
  news: any;

  constructor(
    private route: ActivatedRoute,
    private newsService: NewsService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    console.log('ID từ route:', id);

    if (id) {
      this.newsService.getNewsById(id).subscribe({
        next: data => this.news = data,
        error: err => console.error('Không tìm thấy tin tức:', err)
      });
    }
  }
}
