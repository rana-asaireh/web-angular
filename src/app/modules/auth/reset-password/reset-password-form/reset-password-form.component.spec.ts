import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ResetPasswordFormComponent } from './reset-password-form.component';
import { TranslateModule } from '@ngx-translate/core';

describe('ResetPasswordFormComponent', () => {
  let component: ResetPasswordFormComponent;
  let fixture: ComponentFixture<ResetPasswordFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ResetPasswordFormComponent ],
      imports:[TranslateModule.forRoot(),]
    })
        .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ResetPasswordFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create reset password form', () => {
    expect(component).toBeTruthy();
  });

  it('should create a form with password and confirm input and submit  button', () => {

    const passwordContainer = fixture.debugElement.nativeElement.querySelector('#password');
    const confirmPasswordContainer = fixture.debugElement.nativeElement.querySelector('#confirm-password');
    const submitBtnContainer = fixture.debugElement.nativeElement.querySelector('#submit-btn');
    expect(passwordContainer).toBeDefined();
    expect(confirmPasswordContainer).toBeDefined();
    expect(submitBtnContainer).toBeDefined();
  });

});
