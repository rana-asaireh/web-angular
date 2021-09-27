import { Component, OnInit } from '@angular/core';
import { LandingService } from '../services/landing.service';

@Component({
	selector: 'hyr-landing-page-wrapper',
	templateUrl: './landing-page-wrapper.component.html',
	styleUrls: ['./landing-page-wrapper.component.scss'],
})
export class LandingPageWrapperComponent implements OnInit {
	content = '';
	selectors = [];
	constructor(private landingService: LandingService) {}

	ngOnInit(): void {
		this.getActiveLanding();
	}

	getActiveLanding(): void {
		this.landingService.getActiveLanding().subscribe((data: string) => {
			this.content = data;
		});
	}
}
