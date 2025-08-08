import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { BestSeller } from '../models/bestseller';

@Injectable({
  providedIn: 'root'
})
export class BestSellerService {
  private apiUrl = 'https://backend-funsport-6e9i.onrender.com/v1/bestseller';

  constructor(private http: HttpClient) {}

  getAll(): Observable<BestSeller[]> {
    return this.http.get<BestSeller[]>(this.apiUrl);
  }

  add(data: BestSeller): Observable<BestSeller> {
    return this.http.post<BestSeller>(this.apiUrl, data);
  }

  delete(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }

  update(id: string, data: Partial<BestSeller>): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}`, data);
  }
}
