import { Component, Input, OnInit } from '@angular/core';
import { SALARY_BENEFITS, SALARY_BENEFITS_TYPES, SALARY_BENEFITS_VALUES } from '@shared/constants/general';
import { Benefit } from '@shared/models/job-benefit.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';

@Component({
	selector: 'hyr-job-benefits',
	templateUrl: './job-benefits.component.html',
	styleUrls: ['./job-benefits.component.scss'],
})
export class JobBenefitsComponent implements OnInit {
	@Input() selectedTab = 'All';
	@Input() benefitsList!: Benefit[][];
	websiteSettings!: WebsiteSettings;
	isSiteEmployer = false;
	SALARY_BENEFITS_TYPES = SALARY_BENEFITS_TYPES;
	SALARY_BENEFITS_VALUES = SALARY_BENEFITS_VALUES;
	SALARY_BENEFITS_TYPES_LIST = SALARY_BENEFITS;
	benefits: any[] = [];
	currentLanguage = '';
	defaultCurrency = '';

	constructor() {}

	ngOnInit(): void {}
	selectTab(tab: string): void {
		this.selectedTab = tab;
	}

	isTabSelected(tab: string): boolean {
		return this.selectedTab === tab;
	}
}
