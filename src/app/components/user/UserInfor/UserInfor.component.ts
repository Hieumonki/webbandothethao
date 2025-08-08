import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { NgIf } from '@angular/common';

@Component({
  selector: 'app-user-info',
  standalone: true,
  imports: [NgIf],
  templateUrl: './UserInfor.component.html',
  styleUrls: ['./UserInfor.component.css']
})
export class UserInfoComponent implements OnInit {
  user: any = null;

  constructor(private http: HttpClient, private router: Router) {}

  ngOnInit(): void {
    const token = localStorage.getItem('token');
    if (!token) {
      this.router.navigate(['/login']);
      return;
    }

    this.http.get('http://127.0.0.1:8000/v1/user/me', {
      headers: { Authorization: `Bearer ${token}` }
    }).subscribe({
      next: (data: any) => {
        this.user = data;
        console.log('Thông tin người dùng:', data);
      },
      error: (err) => {
        console.error('Không lấy được thông tin người dùng', err);
        this.router.navigate(['/login']);
      }
    });
  }

  logout(): void {
    localStorage.removeItem('token');
    this.router.navigate(['/login']);
  }
}
