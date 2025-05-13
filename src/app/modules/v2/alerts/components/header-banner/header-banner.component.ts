import { Component, OnInit } from '@angular/core';
import { environment } from 'src/environments/environment';

@Component({
	selector: 'hyr-header-banner',
	templateUrl: './header-banner.component.html',
	styleUrls: ['./header-banner.component.scss'],
})
export class HeaderBannerComponent implements OnInit {
	canShowHeaderBanner = false;

	ngOnInit(): void {
		this.canShowHeaderBanner = environment.enviromentMode === 'testing';
	}
}
