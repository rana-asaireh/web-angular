import { Component, Input, OnInit } from '@angular/core';
import { SALARY_BENEFITS_TYPES_TABS, SALARY_BENEFITS } from '@shared/constants/general';
import { Benefit } from '@shared/models/job-benefit.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';

@Component({
	selector: 'hyr-jobbenefits-deductions-section',
	templateUrl: './benefits-deductions.component.html',
	styleUrls: ['./benefits-deductions.component.scss'],
})
export class JobBenefitsDeductionSectionComponent implements OnInit {
	@Input() benefitsList!: Benefit[][];
	websiteSettings!: WebsiteSettings;
	SALARY_BENEFITS = SALARY_BENEFITS;
	SALARY_BENEFITS_TYPES_LIST = SALARY_BENEFITS_TYPES_TABS;
	currentLanguage = '';
	defaultCurrency = '';
	benefitTypeTabs: string[] = [];
	selectedTab = SALARY_BENEFITS_TYPES_TABS.ALL;
	filterBenefitsList!: Benefit[][];

	constructor(
		private websiteSettingsService: WebsiteSettingsService,
		private currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {
		this.filterBenefitsList = [...this.benefitsList];
		this.getCurrentLanguage();
		this.generateBenefitTypeTabs();
		this.setDefaultCurrency();
	}
	
	setDefaultCurrency(): void {
		this.defaultCurrency = this.websiteSettingsService.getWebsiteSettings().default_currency;
	}

	generateBenefitTypeTabs(): void {
		this.benefitTypeTabs = Object.values(this.SALARY_BENEFITS_TYPES_LIST);
	}

	getCurrentLanguage() {
		this.currentLanguage = this.currentUserService?.getCurrentLanguage()?.toUpperCase();
	}

	selectTab({ tab }: { tab: string }): void {
		this.selectedTab = tab;
		this.getFilteredBenefitsList();
	}

	getFilteredBenefitsList(): void {
		if (this.selectedTab === this.SALARY_BENEFITS_TYPES_LIST.ALL) {
			this.filterBenefitsList = [...this.benefitsList];
		} else {
			this.filterBenefitsList = this.benefitsList.filter(
				jobBenefits => this.SALARY_BENEFITS?.[jobBenefits[0]?.type] === this.selectedTab,
			);
		}
	}
}
