import { Component, OnInit } from '@angular/core';
import { ALERT_TYPES } from '../../../../../shared/components/alert/alert.component';
import { SalaryScaleService } from '../service/salary-scale.service';

@Component({
	selector: 'hyr-salary-scale-structure',
	templateUrl: './salary-scale-structure.component.html',
	styleUrls: ['./salary-scale-structure.component.scss'],
})
export class SalaryScaleStructureComponent implements OnInit {
	isLoading = false;
	errorMsg = '';
	successMsg = '';
	alertType = ALERT_TYPES.SUCCESS;

	constructor(private salaryScaleService: SalaryScaleService) {}

	ngOnInit(): void {
		this.salaryScaleService.getSalaryScaleLevels().subscribe(
			data => {
				console.log(data);
			},
			() => {},
		);
	}

	submitSalaryScaleStructureForm(data: any): void {
		this.isLoading = true;
		this.errorMsg = '';
		this.successMsg = '';

		this.salaryScaleService.update(data).subscribe(
			() => {
				this.successMsg = '';
				this.isLoading = false;
			},
			error => {
				this.isLoading = false;
				this.errorMsg = error?.error?.message;
			},
		);
	}
}
