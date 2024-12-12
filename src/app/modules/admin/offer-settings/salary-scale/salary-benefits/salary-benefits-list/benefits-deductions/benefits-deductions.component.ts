import { Component, Input, OnInit } from '@angular/core';
import { SALARY_BENEFITS, SALARY_BENEFITS_TYPES } from '@shared/constants/general';
import { Benefit } from '@shared/models/job-benefit.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { SalaryBenefitsService } from '../../service/salary-benefits.service';

@Component({
	selector: 'hyr-salary-benefits-and-deductions',
	templateUrl: './benefits-deductions.component.html',
	styleUrls: ['./benefits-deductions.component.scss'],
})
export class JobBenefitsDeductionSectionComponent implements OnInit {
	@Input() benefitsList!: Benefit[][];
	websiteSettings!: WebsiteSettings;
	SALARY_BENEFITS = SALARY_BENEFITS;
	currentLanguage = '';
	defaultCurrency = '';
	benefitTypeTabs: string[] = [];
	selectedTab = SALARY_BENEFITS_TYPES.FREE_TEXT;
	filteredBenefitsList!: Benefit[][];

	constructor(
		private websiteSettingsService: WebsiteSettingsService,
		private currentUserService: CurrentUserService,
		private salaryBenefitsService: SalaryBenefitsService,
	) {}

	ngOnInit(): void {
		this.filteredBenefitsList = [...this.benefitsList];
		this.getCurrentLanguage();
		this.generateBenefitTypeTabs();
		this.getDefaultCurrency();
		this.getFilteredBenefitsList();
	}

	getDefaultCurrency(): void {
		this.defaultCurrency = this.websiteSettingsService.getWebsiteSettings().default_currency;
	}

	generateBenefitTypeTabs(): void {
		this.benefitTypeTabs = this.salaryBenefitsService.generateBenefitTypeTabs();
	}

	getCurrentLanguage() {
		this.currentLanguage = this.currentUserService?.getCurrentLanguage()?.toUpperCase();
	}

	selectTab({ tab }: { tab: string }): void {
		this.selectedTab = tab;
		this.getFilteredBenefitsList();
	}

	getFilteredBenefitsList(): void {
		this.filteredBenefitsList = this.salaryBenefitsService.getFilteredBenefitsList({
			selectedTab: this.selectedTab,
			benefitsList: this.benefitsList,
		});
	}
}
