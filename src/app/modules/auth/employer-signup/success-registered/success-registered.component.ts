import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
	selector: 'hyr-success-registered',
	templateUrl: './success-registered.component.html',
	styleUrls: ['./success-registered.component.scss'],
})
export class SuccessRegisteredComponent {
	constructor(private router: Router) {}

	onClick(): void {
		this.router.navigateByUrl(`/`);
	}
}
