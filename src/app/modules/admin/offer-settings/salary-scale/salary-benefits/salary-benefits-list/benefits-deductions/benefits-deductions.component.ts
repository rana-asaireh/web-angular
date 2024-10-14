import { Component, Input, OnInit, OnChanges, SimpleChanges } from '@angular/core';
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
export class JobBenefitsDeductionSectionComponent implements OnInit, OnChanges {
	@Input() benefitsList!: Benefit[][];
	websiteSettings!: WebsiteSettings;
	SALARY_BENEFITS = SALARY_BENEFITS;
	SALARY_BENEFITS_TYPES_LIST = SALARY_BENEFITS_TYPES_TABS;
	currentLanguage = '';
	defaultCurrency = '';
	benifitNotFound = false;
	benefitTypesArray: string[] = [];
	selectedTab = SALARY_BENEFITS_TYPES_TABS.ALL;
	filterBenefitsList!: Benefit[][];

	constructor(
		private websiteSettingsService: WebsiteSettingsService,
		private currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {
		this.currentLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.benefitTypesArray = Object.values(this.SALARY_BENEFITS_TYPES_LIST);
		this.filterBenefitsList = [...this.benefitsList];
		this.defaultCurrency = this.websiteSettingsService.getWebsiteSettings().default_currency;
		this.checkForMessageDisplay();
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes.selectedTab || changes.benefitsList) {
			this.checkForMessageDisplay();
		}
	}

	selectTab({ tab }: { tab: string }): void {
		this.selectedTab = tab;
		this.filterJobBenefits();
		this.checkForMessageDisplay();
	}

	filterJobBenefits(): void {
		if (this.selectedTab === this.SALARY_BENEFITS_TYPES_LIST.ALL) {
			this.filterBenefitsList = [...this.benefitsList];
			this.benifitNotFound = false;
		} else {
			this.filterBenefitsList = this.benefitsList.filter(
				jobBenefits => this.SALARY_BENEFITS?.[jobBenefits[0]?.type] === this.selectedTab,
			);
			this.benifitNotFound = !this.filterBenefitsList.length;
		}
	}

	checkForMessageDisplay(): void {
		this.benifitNotFound = !(
			this.selectedTab === this.SALARY_BENEFITS_TYPES_LIST.ALL ||
			this.benefitsList?.some(jobBenefits => {
				return this.SALARY_BENEFITS?.[jobBenefits[0]?.type] === this.selectedTab;
			})
		);
	}
}
