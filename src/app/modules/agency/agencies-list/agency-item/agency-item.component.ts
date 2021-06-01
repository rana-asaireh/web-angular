import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Agency } from '@shared/models/agency.model';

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

	ngOnInit(): void {}
}
