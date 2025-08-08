import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class NewsService {
  private apiUrl = 'https://backend-funsport-6e9i.onrender.com/v1/news';


  constructor(private http: HttpClient) {}

  getAllNews(): Observable<any[]> {
    return this.http.get<any[]>(this.apiUrl);
  }
  getNewsById(id: string) {
  return this.http.get<any>(`https://backend-funsport-6e9i.onrender.com/v1/news/${id}`);
}
}
