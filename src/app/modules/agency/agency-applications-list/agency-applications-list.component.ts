import { Location } from '@angular/common';
import { Component, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-agency-applications-list',
	templateUrl: './agency-applications-list.component.html',
	styleUrls: ['./agency-applications-list.component.scss'],
})
export class AgencyApplicationsListComponent implements OnInit {
	constructor(private location: Location) {}

	ngOnInit(): void {}

	goBack(): void {
		this.location.back();
	}
}
