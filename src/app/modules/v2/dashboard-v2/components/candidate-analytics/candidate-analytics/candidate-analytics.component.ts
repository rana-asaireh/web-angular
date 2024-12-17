import { Component, OnDestroy, OnInit } from '@angular/core';
import { MainNavMenuService } from '@shared/components/hyr-ui/components/main-nav-menu/main-nav-menu.service';
@Component({
	selector: 'hyr-candidate-analytics',
	templateUrl: './candidate-analytics.component.html',
	styleUrls: ['./candidate-analytics.component.scss'],
})
export class CandidateAnalyticsComponent implements OnInit, OnDestroy {
	constructor(public mainNavService: MainNavMenuService) {}

	ngOnInit(): void {
		this.mainNavService.hideSlider = true;
	}

	ngOnDestroy(): void {
		this.mainNavService.hideSlider = false;
	}
}
