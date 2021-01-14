import { Component, OnInit } from '@angular/core';
import { AuthService } from '../auth.service';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'hyr-reset-password',
  templateUrl: './reset-password.component.html',
  styleUrls: ['./reset-password.component.scss']
})
export class ResetPasswordComponent implements OnInit {
  isLoading = false;
  isPasswordUpdated = false;
  errorMsg = '';
  userId: string | null = '';
  token: string | null = '';

  constructor(
      private authService: AuthService,
      private router: Router,
      private activatedRoute: ActivatedRoute
  ) {}

  ngOnInit(): void {
    // Get user id, token from the link
    this.userId = this.activatedRoute.snapshot.paramMap.get("id");
    this.token = this.activatedRoute.snapshot.paramMap.get("token");
  }

  submitResetPassword = (passwordData: any) => {
    this.isLoading = true;
    this.isPasswordUpdated = false;
    this.errorMsg = '';

    this.authService.resetPassword({
      password: passwordData.password,
      password_confirmation: passwordData.confirmPassword,
      userId: this.userId,
      token: this.token,
    }).subscribe(
        () => {
          this.isPasswordUpdated = true;
          this.isLoading = false;
        },
        () => {
          this.isLoading = false;
          this.errorMsg = 'error_happened';
        }
    );
  }
}
