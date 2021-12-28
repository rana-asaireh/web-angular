import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { AgencyEmployee } from '@shared/models/agency.model';

@Component({
	selector: 'hyr-employee-item',
	templateUrl: './employee-item.component.html',
	styleUrls: ['./employee-item.component.scss'],
})
export class EmployeeItemComponent implements OnInit {
	@Input() employee!: AgencyEmployee;
	@Output() editEmployee: EventEmitter<AgencyEmployee> = new EventEmitter();
	@Output() deleteEmployee: EventEmitter<AgencyEmployee> = new EventEmitter();

	constructor() {}

	ngOnInit(): void {}
}
