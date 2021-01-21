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
    errorMsg = '';

    constructor(private authService: AuthService, private router: Router) {}

    ngOnInit(): void {
    }

    submitLogin = (loginData: any) => {
        this.isLoading = true;
        this.errorMsg = '';

        this.authService.login(loginData).subscribe(
            () => {
                this.isLoading = false;
                this.router.navigate(['/admin']);
            },
            error => {
                this.isLoading = false;
                this.errorMsg = error?.error?.message;
            }
        );
    }
}
