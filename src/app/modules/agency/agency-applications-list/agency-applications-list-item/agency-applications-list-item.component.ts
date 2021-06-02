import { Component, Input, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-agency-applications-list-item',
	templateUrl: './agency-applications-list-item.component.html',
	styleUrls: ['./agency-applications-list-item.component.scss'],
})
export class AgencyApplicationsListItemComponent implements OnInit {
	// TODO: add types when BE is ready
	@Input() applicant: any;

	constructor() {}

	ngOnInit(): void {}
}
