import { Component, OnInit, ViewChild } from '@angular/core';

@Component({
	selector: 'hyr-application-sub-stages',
	templateUrl: './application-sub-stages.component.html',
	styleUrls: ['./application-sub-stages.component.scss'],
})
export class ApplicationSubStagesComponent implements OnInit {
	constructor() {}

	@ViewChild('nav') ngbNav: any;
	activeTab = 'profile';

	ngOnInit(): void {}

	changeTab(tabId: string): void {
		this.activeTab = tabId;
	}
}
