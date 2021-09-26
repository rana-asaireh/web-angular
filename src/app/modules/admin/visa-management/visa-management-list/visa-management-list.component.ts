import { Component, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-visa-management-list',
	templateUrl: './visa-management-list.component.html',
	styleUrls: ['./visa-management-list.component.scss'],
})
export class VisaManagementListComponent implements OnInit {
	canCreate = true;

	constructor() {}

	ngOnInit(): void {}
}
