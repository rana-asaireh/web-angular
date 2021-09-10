import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Agency } from '@shared/models/agency.model';
import { translateDropDownField } from '@shared/utilities/translate-dropdown-fields';

@Component({
	selector: 'hyr-agency-item',
	templateUrl: './agency-item.component.html',
	styleUrls: ['./agency-item.component.scss'],
})
export class AgencyItemComponent implements OnInit {
	@Output() editAgency = new EventEmitter<any>();
	@Output() deleteAgency = new EventEmitter<any>();
	@Input() agency!: Agency;
	@Input() canUpdate = false;
	@Input() canDelete = false;

	constructor() {}

	ngOnInit(): void {
		this.translateCardFields();
	}

	translateCardFields(): void {
		translateDropDownField(this.agency.country);
		translateDropDownField(this.agency.city);
	}
}
