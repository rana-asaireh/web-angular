import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

@Component({
	selector: 'hyr-signup-type',
	templateUrl: './signup-type.component.html',
	styleUrls: ['./signup-type.component.scss'],
})
export class SignupTypeComponent implements OnInit {
	types = [
		{ key: 'jobseeker', image: '/assets/images/employer/employer.svg' },
		{ key: 'employer', image: '/assets/images/employer/jobs-seeker.svg' },
	];

	constructor(private router: Router) {}

	ngOnInit(): void {}

	onClick(type: string) {
		this.router.navigateByUrl(`/auth/${type}/signup`);
	}
}
