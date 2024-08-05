import { Component } from '@angular/core';

@Component({
	selector: 'hyr-auth-layout',
	templateUrl: './auth-layout.component.html',
	styleUrls: ['./auth-layout.component.scss'],
})
export class AuthLayoutComponent {
	copyRightDate: number = new Date().getFullYear();
	constructor() {}
}
