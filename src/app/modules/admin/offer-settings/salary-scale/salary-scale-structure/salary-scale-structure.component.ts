import { Component, OnInit } from '@angular/core';
import { ALERT_TYPES } from '@shared/components/alert/alert.component';
import { SalaryScaleService } from '../service/salary-scale.service';
import { TranslateService } from '@ngx-translate/core';
import { ToastService } from '@shared/services/toast/toast.service';
import { SalaryScaleLevel } from '@shared/models/salary-scale.model';

@Component({
	selector: 'hyr-salary-scale-structure',
	templateUrl: './salary-scale-structure.component.html',
	styleUrls: ['./salary-scale-structure.component.scss'],
})
export class SalaryScaleStructureComponent implements OnInit {
	isLoading = false;
	alertType = ALERT_TYPES.SUCCESS;
	salaryScaleLevels: SalaryScaleLevel[] = [
		{
			name: '',
			order: 0,
			_id: '',
			deleted: false,
			units: [],
		},
	];

	constructor(
		private salaryScaleService: SalaryScaleService,
		private toastService: ToastService,
		private translateService: TranslateService,
	) {}

	ngOnInit(): void {
		this.getSalaryScalesLevels();
	}

	getSalaryScalesLevels(): void {
		this.salaryScaleService.getSalaryScaleLevels().subscribe(
			data => {
				if (data.length) {
					this.salaryScaleLevels = data;
				}
			},
			() => {},
		);
	}

	updateSalaryScaleStructureForm(data: any): void {
		this.isLoading = true;

		this.salaryScaleService.update(data).subscribe(
			() => {
				this.toastService.show(
					this.translateService.instant('settings.offer_settings.salary_scale_updated_successfully'),
					{ classname: 'bg-success text-light' },
				);
				this.isLoading = false;
				this.getSalaryScalesLevels();
			},
			() => {
				this.isLoading = false;
			},
		);
	}
}
