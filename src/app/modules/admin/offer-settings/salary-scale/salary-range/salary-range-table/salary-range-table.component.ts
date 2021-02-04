import { Component, Input, OnInit } from '@angular/core';
import { SalaryRang } from 'src/app/shared/models/salary-scale.model';
import { TableColumn, TableRow } from 'src/app/shared/models/table.model';
import { SalaryRangeService } from '../salary-range.service';

@Component({
	selector: 'hyr-salary-range-table',
	templateUrl: './salary-range-table.component.html',
	styleUrls: ['./salary-range-table.component.scss'],
})
export class SalaryRangeTableComponent implements OnInit {
	@Input() columns: TableColumn[] = [];
	@Input() rows: TableRow[] = [];
	constructor(private salaryRangeService: SalaryRangeService) {}

	ngOnInit(): void {
		this.salaryRangeService.getSalaryRanges().subscribe((salaryRanges: SalaryRang[]) => {
			/* 			this.rows = salaryRanges.map((salaryRange) => {
				
			}); */
		});
	}
}
