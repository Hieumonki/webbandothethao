import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { NewsService } from '../../../services/news.service';

@Component({
  selector: 'app-news-detail',
  templateUrl: './news-detail.component.html',
  styleUrls: ['./news-detail.component.css'],
   imports: [CommonModule],

})
export class NewsDetailComponent implements OnInit {
  news: any;

  constructor(
    private route: ActivatedRoute,
    private newsService: NewsService
  ) { }

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    console.log('ID lấy từ route:', id);

    if (id) {
      this.newsService.getNewsById(id).subscribe({
        next: (data) => {

            console.log('API trả về:', data);
            this.news = data?.data || data;
            console.log('Gán vào this.news:', this.news);


        },
        error: (err) => {
          console.error('Lỗi khi tải chi tiết tin tức:', err);
        }
      });
    }
  }
}
