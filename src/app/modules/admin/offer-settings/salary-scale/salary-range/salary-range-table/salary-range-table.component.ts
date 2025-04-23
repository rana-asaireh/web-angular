import { Component, EventEmitter, Input, Output } from '@angular/core';
import { TableColumn, TableRow } from '@shared/models/table.model';

@Component({
	selector: 'hyr-salary-range-table',
	templateUrl: './salary-range-table.component.html',
	styleUrls: ['./salary-range-table.component.scss'],
})
export class SalaryRangeTableComponent {
	@Output() edit: EventEmitter<{ row: TableRow; index: number }> = new EventEmitter();
	@Output() delete: EventEmitter<{ row: TableRow; index: number }> = new EventEmitter();
	@Output() addSalaryPosition: EventEmitter<{ row: TableRow; index: number }> = new EventEmitter();
	@Input() columns: TableColumn[] = [];
	@Input() rows: TableRow[] = [];
	@Input() canAddSalaryPosition = false;
}
