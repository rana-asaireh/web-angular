import { Component, OnInit } from '@angular/core';
import { ALERT_TYPES } from '../../../../../shared/components/alert/alert.component';
import { SalaryScaleService } from '../service/salary-scale.service';
import { ScaleLevel } from '../../../../../shared/models/salary-scale';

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
	salaryScaleLevels: ScaleLevel[] = [
		{
			name: '',
			order: 0,
			_id: '',
		},
	];

	constructor(private salaryScaleService: SalaryScaleService) {}

	ngOnInit(): void {
		this.getSalaryScalesLevels();
	}

	getSalaryScalesLevels(): void {
		this.salaryScaleService.getSalaryScaleLevels().subscribe(
			(data: ScaleLevel[]) => {
				this.salaryScaleLevels = data;
			},
			() => {},
		);
	}

	updateSalaryScaleStructureForm(data: any): void {
		this.isLoading = true;
		this.errorMsg = '';
		this.successMsg = '';

		this.salaryScaleService.update(data).subscribe(
			() => {
				this.successMsg = 'settings.offer_settings.salary_scale_updated_successfully';
				this.isLoading = false;
				this.getSalaryScalesLevels();
			},
			error => {
				this.isLoading = false;
				this.errorMsg = error?.error?.message;
			},
		);
	}
}
