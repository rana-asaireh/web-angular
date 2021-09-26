import { Component, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-visa-management-item',
	templateUrl: './visa-management-item.component.html',
	styleUrls: ['./visa-management-item.component.scss'],
})
export class VisaManagementItemComponent implements OnInit {
	canDelete = true;
	canUpdate = true;

	constructor() {}

	ngOnInit(): void {}
}
