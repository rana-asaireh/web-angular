import { Component, EventEmitter, Input, Output } from '@angular/core';
import { TableColumn, TableRow } from '@shared/models/table.model';

@Component({
	selector: 'hyr-salary-range-table',
	templateUrl: './salary-range-table.component.html',
	styleUrls: ['./salary-range-table.component.scss'],
})
export class SalaryRangeTableComponent {
	@Output() edit: EventEmitter<any> = new EventEmitter();
	@Output() delete: EventEmitter<any> = new EventEmitter();
	@Output() addSalaryPosition: EventEmitter<any> = new EventEmitter();
	@Input() columns: TableColumn[] = [];
	@Input() rows: TableRow[] = [];
	@Input() canAddSalaryPosition = false;
}
