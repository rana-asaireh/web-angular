import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { LoginComponent } from './login.component';
import { AuthService } from '../auth.service';
import { HttpClientModule } from '@angular/common/http';
import { TranslateModule } from '@ngx-translate/core';
import { LoginFormComponent } from './login-form/login-form.component';

describe('LoginComponent', () => {

    let fixture: ComponentFixture<LoginComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [
                RouterTestingModule,
                HttpClientModule,
                TranslateModule.forRoot(),
            ],
            declarations: [
                LoginComponent,
                LoginFormComponent
            ],
            providers: [
                AuthService
            ]
        }).compileComponents();
    });

    it('should create the login component', () => {
        fixture = TestBed.createComponent(LoginComponent);
        const app = fixture.componentInstance;
        expect(app).toBeTruthy();
    });

    it('should render a h3 tag', () => {
        fixture = TestBed.createComponent(LoginComponent);
        const title = fixture.nativeElement.querySelector('h3');
        expect(title).toBeDefined();
    });

    it('should render login form component', () => {
        fixture = TestBed.createComponent(LoginComponent);
        const form = fixture.nativeElement.querySelector('#login-form');
        expect(form).toBeDefined();
    });

});
