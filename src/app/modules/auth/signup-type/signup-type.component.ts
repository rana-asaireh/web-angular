import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
	selector: 'hyr-signup-type',
	templateUrl: './signup-type.component.html',
	styleUrls: ['./signup-type.component.scss'],
})
export class SignupTypeComponent {
	types = [
		{ key: 'jobseeker', icon: 'ri-building-4-fill' },
		{ key: 'employer', icon: 'ri-user-2-fill' },
	];

	constructor(private router: Router) {}

	onClick(type: string): void {
		this.router.navigateByUrl(`/auth/${type}/signup`);
	}
}
