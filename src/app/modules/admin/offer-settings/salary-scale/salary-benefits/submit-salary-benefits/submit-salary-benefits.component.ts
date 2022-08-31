import { Component, OnInit } from '@angular/core';
import { SalaryBenefitsService } from '../service/salary-benefits.service';
import { Location } from '@angular/common';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { REDIRECT_AFTER_TIME, TOAST_DEFAULT_DELAY } from '@shared/constants/general';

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
		private route: ActivatedRoute,
	) {}

	benefitId = '';
	action = 'create';
	isLoading = false;

	ngOnInit(): void {
		this.route.paramMap.subscribe((params: ParamMap) => {
			const benefitId = params.get('id') as string;

			if (benefitId) {
				this.action = 'update';
				this.benefitId = benefitId;
			}
		});
	}

	submitSalaryBenefitForm($event: any): void {
		this.isLoading = true;
		if (this.action === 'create') {
			this.salaryBenefitsService.createBenefit($event).subscribe(
				() => {
					this.isLoading = false;
					this.toastService.show(
						this.translate.instant('settings.offer_settings.new_benefit_created_successfully'),
						{
							classname: 'bg-success text-light',
							delay: TOAST_DEFAULT_DELAY,
						},
					);

					setTimeout(() => {
						this.router.navigate(['/admin/offer-settings/salary-scale/benefits']);
					}, REDIRECT_AFTER_TIME);
				},
				() => {
					this.isLoading = false;
				},
			);
		} else {
			this.salaryBenefitsService.updateBenefit($event, this.benefitId).subscribe(
				() => {
					this.isLoading = false;
					this.toastService.show(
						this.translate.instant('settings.offer_settings.benefit_updated_successfully'),
						{
							classname: 'bg-success text-light',
							delay: TOAST_DEFAULT_DELAY,
						},
					);

					setTimeout(() => {
						this.router.navigate(['/admin/offer-settings/salary-scale/benefits']);
					}, REDIRECT_AFTER_TIME);
				},
				() => {
					this.isLoading = false;
				},
			);
		}
	}

	goBack(): void {
		this.location.back();
	}
}
