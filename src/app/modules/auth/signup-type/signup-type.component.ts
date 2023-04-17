import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
	selector: 'hyr-signup-type',
	templateUrl: './signup-type.component.html',
	styleUrls: ['./signup-type.component.scss'],
})
export class SignupTypeComponent {
	types = [
		{ key: 'jobseeker', image: '/assets/images/employer/employer.svg' },
		{ key: 'employer', image: '/assets/images/employer/jobs-seeker.svg' },
	];

	constructor(private router: Router) {}

	onClick(type: string): void {
		this.router.navigateByUrl(`/auth/${type}/signup`);
	}
}
