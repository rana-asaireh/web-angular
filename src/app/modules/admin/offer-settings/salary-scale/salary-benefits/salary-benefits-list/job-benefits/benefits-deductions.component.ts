import { Component, Input, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { SALARY_BENEFITS, SALARY_BENEFITS_TYPES } from '@shared/constants/general';
import { Benefit } from '@shared/models/job-benefit.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';

@Component({
	selector: 'hyr-benefits-deductions',
	templateUrl: './benefits-deductions.component.html',
	styleUrls: ['./benefits-deductions.component.scss'],
})
export class JobBenefitsComponent implements OnInit, OnChanges {
	@Input() benefitsList!: Benefit[][];
	websiteSettings!: WebsiteSettings;
	isSiteEmployer = false;
	SALARY_BENEFITS_TYPES = SALARY_BENEFITS_TYPES;
	SALARY_BENEFITS_TYPES_LIST = { All: 'all', ...SALARY_BENEFITS };
	currentLanguage = '';
	defaultCurrency = '';
	benifitNotFound = false;
	benefitTypesArray: string[] = [];
	selectedTab = 'all';

	ngOnInit(): void {
		this.benefitTypesArray = Object.values(this.SALARY_BENEFITS_TYPES_LIST);
		this.checkForMessageDisplay();
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes.selectedTab || changes.benefitsList) {
			this.checkForMessageDisplay();
		}
	}

	selectTab({ tab }: { tab: string }): void {
		this.selectedTab = tab;
		this.checkForMessageDisplay();
	}

	checkForMessageDisplay(): void {
		if (!this.benefitsList || this.benefitsList.length === 0) {
			this.benifitNotFound = false;
			return;
		}
		const hasMatchingData = this.benefitsList.some(jobBenefits => {
			const type = jobBenefits[0]?.type;
			const isTypeIncluded = ['all', this.SALARY_BENEFITS_TYPES_LIST?.[type]].includes(this.selectedTab);
			return isTypeIncluded;
		});

		this.benifitNotFound = !hasMatchingData;
	}
}
