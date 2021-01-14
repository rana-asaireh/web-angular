import { Component, OnInit } from '@angular/core';
import { AuthService } from '../auth.service';

@Component({
  selector: 'hyr-forget-password',
  templateUrl: './forget-password.component.html',
  styleUrls: ['./forget-password.component.scss']
})
export class ForgetPasswordComponent implements OnInit {
  isLoading = false;
  formSubmittedSuccessfully = false;
  errorMsg = '';

  constructor(private authService: AuthService) {}

  ngOnInit(): void {
  }

  submitForgetPassword = (email: string) => {
    this.isLoading = true;
    this.formSubmittedSuccessfully = false;
    this.errorMsg = '';

    this.authService.forgetPassword(email).subscribe(
        () => {
          this.isLoading = false;
          this.formSubmittedSuccessfully = true;
        },
        () => {
          this.isLoading = false;
          this.errorMsg = 'error_happened';
        }
    );
  }
}
