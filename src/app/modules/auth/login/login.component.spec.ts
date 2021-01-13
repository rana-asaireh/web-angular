import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LoginComponent } from './login.component';
import { AuthService } from '../auth.service';

describe('LoginComponent', () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LoginComponent ],
      providers: [AuthService]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });


  it('should render a h3 tag', () => {
    const title = fixture.debugElement.nativeElement.querySelector('h3');
    expect(title).toBeDefined();
  });

  it('should render a login form', () => {
    const loginForm = fixture.debugElement.nativeElement.querySelector('#login-form');
    expect(loginForm).toBeDefined();
  });
});
