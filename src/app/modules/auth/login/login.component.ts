import { Component, OnInit } from '@angular/core';
import { AuthService } from '../auth.service';
import {Router} from '@angular/router';

@Component({
  selector: 'hyr-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit {
  isLoading = false;
  errorMSg = '';

  constructor(private authService: AuthService, private router: Router) {}

  ngOnInit(): void {
  }

  submitLogin = (loginData: any) => {
    this.isLoading = true;
    this.errorMSg = '';

    this.authService.login(loginData).subscribe(
        data => {
          this.isLoading = false;
          this.router.navigate(['/admin']);
        },
        error => {
          this.isLoading = false;

          // todo:: should read it from backend when its ready
          this.errorMSg = 'INVALID_CREDENTIALS';
          //console.log(error?.error?.key);
        }
    );
  }
}
