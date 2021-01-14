import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LoginFormComponent } from './login-form.component';
import { TranslateModule } from '@ngx-translate/core';

describe('LoginFormComponent', () => {
  let component: LoginFormComponent;
  let fixture: ComponentFixture<LoginFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LoginFormComponent ],
      imports:[TranslateModule.forRoot(),]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LoginFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should create a form with email and password input and login button', () => {
    const emailContainer = fixture.debugElement.nativeElement.querySelector('#email');
    const passwordContainer = fixture.debugElement.nativeElement.querySelector('#password');
    const rememberMe = fixture.debugElement.nativeElement.querySelector('#remember-me');
    const signupLink = fixture.debugElement.nativeElement.querySelector('#signup');
    const forgetPasswordLink = fixture.debugElement.nativeElement.querySelector('#forget-password');
    const submitBtnContainer = fixture.debugElement.nativeElement.querySelector('#submit-btn');
    expect(emailContainer).toBeDefined();
    expect(passwordContainer).toBeDefined();
    expect(rememberMe).toBeDefined();
    expect(signupLink).toBeDefined();
    expect(forgetPasswordLink).toBeDefined();
    expect(submitBtnContainer).toBeDefined();
  });

});
