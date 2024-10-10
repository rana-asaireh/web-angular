import { Component, Input, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { SALARY_BENEFITS_TYPES_TABS, SALARY_BENEFITS } from '@shared/constants/general';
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
	SALARY_BENEFITS = SALARY_BENEFITS;
	SALARY_BENEFITS_TYPES_LIST = SALARY_BENEFITS_TYPES_TABS;
	currentLanguage = '';
	defaultCurrency = '';
	benifitNotFound = false;
	benefitTypesArray: string[] = [];
	selectedTab = SALARY_BENEFITS_TYPES_TABS.ALL;
	fbenefitsList!: Benefit[][];

	ngOnInit(): void {
		this.benefitTypesArray = Object.values(this.SALARY_BENEFITS_TYPES_LIST);
		this.fbenefitsList = [...this.benefitsList];
		this.checkForMessageDisplay();
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes.selectedTab || changes.benefitsList) {
			this.checkForMessageDisplay();
		}
	}

	selectTab({ tab }: { tab: string }): void {
		this.selectedTab = tab;
		this.filter();
		this.checkForMessageDisplay();
	}

	filter(): void {
		this.fbenefitsList =
			this.selectedTab === this.SALARY_BENEFITS_TYPES_LIST.ALL
				? [...this.benefitsList]
				: this.benefitsList.filter(
						jobBenefits => this.SALARY_BENEFITS[jobBenefits[0].type] === this.selectedTab,
				  );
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
