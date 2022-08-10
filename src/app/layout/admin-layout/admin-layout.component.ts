import { Component, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-admin-layout',
	templateUrl: './admin-layout.component.html',
	styleUrls: ['./admin-layout.component.scss'],
})
export class AdminLayoutComponent implements OnInit {
	isNotificationPanelShown = false;
	constructor() {}

	ngOnInit(): void {}
}
