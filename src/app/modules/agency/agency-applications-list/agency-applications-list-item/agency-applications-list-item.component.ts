import { Component, Input, OnInit } from '@angular/core';
import { Applicant } from '@shared/models/applicant';

@Component({
	selector: 'hyr-agency-applications-list-item',
	templateUrl: './agency-applications-list-item.component.html',
	styleUrls: ['./agency-applications-list-item.component.scss'],
})
export class AgencyApplicationsListItemComponent implements OnInit {
	@Input() applicant!: Applicant;

	constructor() {}

	ngOnInit(): void {}
}
