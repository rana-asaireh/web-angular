import { Component, Input, OnInit } from '@angular/core';
import { TableColumn, TableRow } from 'src/app/shared/models/table.model';

@Component({
	selector: 'hyr-salary-range-table',
	templateUrl: './salary-range-table.component.html',
	styleUrls: ['./salary-range-table.component.scss'],
})
export class SalaryRangeTableComponent implements OnInit {
	@Input() columns: TableColumn[] = [
		{
			label: 'Function',
		},
		{
			label: 'Sub-Function',
		},
		{
			label: 'Grade',
		},
		{
			label: 'Level',
		},
		{
			label: 'Range (USD)',
		},
		{
			label: 'Action',
		},
	];
	@Input() rows: TableRow[] = [];
	constructor() {}

	ngOnInit(): void {}
}
