import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Router } from '@angular/router';

@Component({
	selector: 'hyr-signup-type',
	templateUrl: './signup-type.component.html',
	styleUrls: ['./signup-type.component.scss'],
})
export class SignupTypeComponent {
	@Input() types = [
		{ key: 'jobseeker', icon: 'ri-user-2-fill' },
		{ key: 'employer', icon: 'ri-building-4-fill' },
	];
	@Input() header = 'signup.join_us';
	@Output() signupTypeClicked: EventEmitter<{ type: string }> = new EventEmitter();

	constructor(private router: Router) {}

	onClick(type: string): void {
		if (this.signupTypeClicked.observed) {
			this.signupTypeClicked.emit({ type });
		} else {
			this.router.navigateByUrl(`/auth/${type}/signup`);
		}
	}
}
