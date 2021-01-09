import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LoginComponentComponent } from './login-component/login-component.component';
import { LoginComponent } from './login/login.component';

@NgModule({
    declarations: [LoginComponentComponent, LoginComponent],
    imports: [CommonModule],
})
export class LoginModule {}
