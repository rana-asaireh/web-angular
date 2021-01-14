import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ForgetPasswordFormComponent } from './forget-password-form.component';
import { TranslateModule } from '@ngx-translate/core';

describe('LoginFormComponent', () => {
  let component: ForgetPasswordFormComponent;
  let fixture: ComponentFixture<ForgetPasswordFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ForgetPasswordFormComponent ],
      imports:[TranslateModule.forRoot(),]
    })
        .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ForgetPasswordFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create forget password form', () => {
    expect(component).toBeTruthy();
  });

  it('should create a form with email input and  button', () => {

    const passwordContainer = fixture.debugElement.nativeElement.querySelector('#email');
    const submitBtnContainer = fixture.debugElement.nativeElement.querySelector('#submit-btn');
    expect(passwordContainer).toBeDefined();
    expect(submitBtnContainer).toBeDefined();
  });

});
