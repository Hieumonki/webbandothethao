import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { User } from '../models/user';

@Injectable({ providedIn: 'root' })
export class UserService {
  private api = 'https://backend-funsport-6e9i.onrender.com/v1/user';

  constructor(private http: HttpClient) {}

  getUserInfo(): Observable<User> {
    return this.http.get<User>(`${this.api}/me`);
  }

  updateProfile(data: Partial<User>): Observable<User> {
    return this.http.put<User>(`${this.api}/me`, data);
  }

  changePassword(password: string): Observable<any> {
    return this.http.put(`${this.api}/me/password`, { password });
  }
}
