import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { ResetPasswordComponent } from './reset-password.component';
import { AuthService } from '../auth.service';
import { HttpClientModule } from '@angular/common/http';
import { TranslateModule } from '@ngx-translate/core';
import { ResetPasswordFormComponent } from './reset-password-form/reset-password-form.component';

describe('ResetPasswordComponent', () => {

  let fixture: ComponentFixture<ResetPasswordComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        HttpClientModule,
        TranslateModule.forRoot(),
      ],
      declarations: [
        ResetPasswordComponent,
        ResetPasswordFormComponent
      ],
      providers: [
        AuthService
      ]
    }).compileComponents();
  });

  it('should create the reset password component', () => {
    fixture = TestBed.createComponent(ResetPasswordComponent);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render a h3 tag', () => {
    fixture = TestBed.createComponent(ResetPasswordComponent);
    const title = fixture.nativeElement.querySelector('h3');
    expect(title).toBeDefined();
  });

  it('should render reset form component', () => {
    fixture = TestBed.createComponent(ResetPasswordComponent);
    const form = fixture.nativeElement.querySelector('#forget-password-form');
    expect(form).toBeDefined();
  });

});
