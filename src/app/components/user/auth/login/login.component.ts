import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AbstractControl, FormControl, ReactiveFormsModule, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { FormGroup } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../../../services/auth.service';
@Component({
  selector: 'app-login',
  standalone: true,
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css'],
  imports: [RouterModule, ReactiveFormsModule, CommonModule],
})
export class LoginComponent implements OnInit {
  loginForm!: FormGroup;
  registerF!: FormGroup;


  constructor(private authService: AuthService) {
    this.loginForm = new FormGroup({
      'name': new FormControl('', [Validators.required, Validators.minLength(6)]),
      'password': new FormControl('', [Validators.required, Validators.minLength(6)]),
    });

    this.registerF = new FormGroup({
      'name': new FormControl('', [Validators.required, Validators.minLength(6)]),
      'fullName': new FormControl('', [Validators.required]),
      'email': new FormControl('', [Validators.required, Validators.email]),
      'password': new FormControl('', [Validators.required, Validators.minLength(6)]),
      'rePassword': new FormControl('', [Validators.required]),
    });
    this.registerF.setValidators(this.passwordMatchValidator());
  }

  ngOnInit() { }

  passwordMatchValidator(): ValidatorFn {
    return (formGroup: AbstractControl): ValidationErrors | null => {
      const password = formGroup.get('password')?.value;
      const confirmPassword = formGroup.get('rePassword')?.value;

      if (password !== confirmPassword) {
        return { mismatch: true };
      } else {
        return null;
      }
    };
  }

  onRegister() {
    if (this.registerF.invalid) {
      alert('Dữ liệu không hợp lệ ')
    } else {
      this.authService.register(this.registerF.value).subscribe(_data => {
        alert('Bạn đã đăng kí thành công')
      })
    }
  }
onLogin() {
  if (this.loginForm.invalid) {
    alert('Dữ liệu không hợp lệ ');
  } else {
    this.authService.login(this.loginForm.value).subscribe({
      next: (data: any) => {
        alert('Đăng nhập thành công');
        localStorage.setItem('token', `Bearer ${data.accessToken}`); // ✅ dòng quan trọng
        localStorage.setItem('login', JSON.stringify(data)); // có thể giữ nếu bạn muốn lưu thông tin người dùng
        location.assign('/');
      },
      error: (err) => {
        console.error('Lỗi đăng nhập:', err);
        if (err.status === 403) {
          alert('Sai mật khẩu');
        } else if (err.status === 404) {
          alert('Sai tên đăng nhập');
        } else {
          alert('Lỗi không xác định');
        }
      }
    });
  }
}


}
