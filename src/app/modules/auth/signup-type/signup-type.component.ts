import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

@Component({
	selector: 'hyr-signup-type',
	templateUrl: './signup-type.component.html',
	styleUrls: ['./signup-type.component.scss'],
})
export class SignupTypeComponent implements OnInit {
	types = ['jobseeker', 'employer'];
	selectedType = 'jobseeker';

	constructor(private router: Router) {}

	ngOnInit(): void {}

	onTypeChange(type: string) {
		this.selectedType = type;
	}

	onContinue() {
		this.router.navigateByUrl(`/auth/${this.selectedType}/signup`);
	}
}
