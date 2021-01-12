import { Component, OnInit } from '@angular/core';
import { AuthService } from '../auth.service';

@Component({
  selector: 'hyr-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit {
  isLoading = false;

  constructor(private authService: AuthService) {}

  ngOnInit(): void {
  }

  submitLogin = (loginData: any) => {
    this.isLoading = true;

    this.authService.login(loginData).subscribe(
        data => {
          this.isLoading = false;
          //this.router.navigate(['/dashboard']);
        },
        error => {
          this.isLoading = false;
        }
    );
  }
}
