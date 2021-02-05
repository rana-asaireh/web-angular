import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { TableColumn, TableRow } from 'src/app/shared/models/table.model';

@Component({
	selector: 'hyr-salary-range-table',
	templateUrl: './salary-range-table.component.html',
	styleUrls: ['./salary-range-table.component.scss'],
})
export class SalaryRangeTableComponent implements OnInit {
	@Output() edit: EventEmitter<any> = new EventEmitter();
	@Output() delete: EventEmitter<any> = new EventEmitter();
	@Input() columns: TableColumn[] = [];
	@Input() rows: TableRow[] = [];
	constructor() {}

	ngOnInit(): void {}
}
