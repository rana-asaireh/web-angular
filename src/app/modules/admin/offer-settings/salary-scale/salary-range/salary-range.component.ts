import { Component, OnInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TableColumn, TableRow } from 'src/app/shared/models/table.model';
import { SalaryScaleService } from '../service/salary-scale.service';
import { SubmitSalaryRangeComponent } from './submit-salary-range/submit-salary-range.component';

@Component({
	selector: 'hyr-salary-range',
	templateUrl: './salary-range.component.html',
	styleUrls: ['./salary-range.component.scss'],
})
export class SalaryRangeComponent implements OnInit {
	columns: TableColumn[] = [];
	rows: TableRow[] = [];
	constructor(private salaryScaleService: SalaryScaleService, private modalService: NgbModal) {}

	ngOnInit(): void {
		this.salaryScaleService.getSalaryScaleLevels().subscribe(result => {
			this.columns = result.map(level => {
				return {
					label: level.name,
				};
			});
		});
	}

	openAddRangePopup(): void {
		const modalReference = this.modalService.open(SubmitSalaryRangeComponent, {
			size: 'lg',
		});
		modalReference.result.then(
			() => {},
			() => {},
		);
	}
}
