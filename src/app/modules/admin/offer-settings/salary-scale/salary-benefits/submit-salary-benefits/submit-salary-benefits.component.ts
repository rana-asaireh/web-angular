import { Component, OnInit } from '@angular/core';
import { SalaryBenefitsService } from '../service/salary-benefits.service';
import { Location } from '@angular/common';
import { REDIRECT_AFTER_TIME, TOAST_DEFAULT_DELAY } from '@shared/constants';
import { Router } from '@angular/router';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';

@Component({
	selector: 'hyr-submit-salary-benefits',
	templateUrl: './submit-salary-benefits.component.html',
	styleUrls: ['./submit-salary-benefits.component.scss'],
})
export class SubmitSalaryBenefitsComponent implements OnInit {
	constructor(
		private salaryBenefitsService: SalaryBenefitsService,
		private location: Location,
		private toastService: ToastService,
		private translate: TranslateService,
		private router: Router,
	) {}

	benefitsFormId: string | null = '';
	action = 'create';
	isLoading = false;

	ngOnInit(): void {}

	submitSalaryBenefitForm($event: any): void {
		console.log($event);
		this.isLoading = true;
		this.salaryBenefitsService.createSalaryBenefits($event).subscribe(
			(data: any) => {
				this.isLoading = false;
				this.toastService.show(
					this.translate.instant('settings.offer_settings.new_benefit_created_successfully'),
					{
						classname: 'bg-success text-light',
						delay: TOAST_DEFAULT_DELAY,
					},
				);

				setTimeout(() => {
					this.router.navigate(['/admin/evaluation-form']);
				}, REDIRECT_AFTER_TIME);
				console.log(data);
			},
			() => {
				this.isLoading = false;
			},
		);
	}

	goBack(): void {
		this.location.back();
	}
}
