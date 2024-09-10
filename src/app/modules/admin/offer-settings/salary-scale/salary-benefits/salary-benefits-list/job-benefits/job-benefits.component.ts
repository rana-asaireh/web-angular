import { Component, Input, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { SALARY_BENEFITS, SALARY_BENEFITS_TYPES, SALARY_BENEFITS_VALUES } from '@shared/constants/general';
import { Benefit } from '@shared/models/job-benefit.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';

@Component({
	selector: 'hyr-job-benefits',
	templateUrl: './job-benefits.component.html',
	styleUrls: ['./job-benefits.component.scss'],
})
export class JobBenefitsComponent implements OnInit, OnChanges {
	@Input() selectedTab = 'all';
	@Input() benefitsList!: Benefit[][];
	websiteSettings!: WebsiteSettings;
	isSiteEmployer = false;
	SALARY_BENEFITS_TYPES = SALARY_BENEFITS_TYPES;
	SALARY_BENEFITS_VALUES = SALARY_BENEFITS_VALUES;
	SALARY_BENEFITS_TYPES_LIST = SALARY_BENEFITS;
	currentLanguage = '';
	defaultCurrency = '';
	hasShownMessage = false;

	constructor() {}

	ngOnInit(): void {
		this.checkForMessageDisplay();
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes.selectedTab || changes.benefitsList) {
			this.checkForMessageDisplay();
		}
	}

	selectTab(tab: string): void {
		this.selectedTab = tab;
		this.checkForMessageDisplay(); // Recheck when tab is changed
	}

	isTabSelected(tab: string): boolean {
		return this.selectedTab === tab;
	}

	checkForMessageDisplay(): void {
		if (!this.benefitsList || this.benefitsList.length === 0) {
			this.hasShownMessage = false;
			return;
		}
		const hasMatchingData = this.benefitsList.some(jobBenefits => {
			const type = jobBenefits[0]?.type;
			const isTypeIncluded = ['all', this.SALARY_BENEFITS_TYPES_LIST?.[type]].includes(this.selectedTab);
			return isTypeIncluded;
		});

		this.hasShownMessage = !hasMatchingData;
	}
}
