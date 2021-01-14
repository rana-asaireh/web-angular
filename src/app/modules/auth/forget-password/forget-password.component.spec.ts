import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { ForgetPasswordComponent } from './forget-password.component';
import { AuthService } from '../auth.service';
import { HttpClientModule } from '@angular/common/http';
import { TranslateModule } from '@ngx-translate/core';
import { ForgetPasswordFormComponent } from './forget-password-form/forget-password-form.component';

describe('ForgetPasswordComponent', () => {

  let fixture: ComponentFixture<ForgetPasswordComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        HttpClientModule,
        TranslateModule.forRoot(),
      ],
      declarations: [
        ForgetPasswordComponent,
        ForgetPasswordFormComponent
      ],
      providers: [
        AuthService
      ]
    }).compileComponents();
  });

  it('should create the forget password component', () => {
    fixture = TestBed.createComponent(ForgetPasswordComponent);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render a h3 tag', () => {
    fixture = TestBed.createComponent(ForgetPasswordComponent);
    const title = fixture.nativeElement.querySelector('h3');
    expect(title).toBeDefined();
  });

  it('should render login form component', () => {
    fixture = TestBed.createComponent(ForgetPasswordComponent);
    const form = fixture.nativeElement.querySelector('#forget-password-form');
    expect(form).toBeDefined();
  });

});
