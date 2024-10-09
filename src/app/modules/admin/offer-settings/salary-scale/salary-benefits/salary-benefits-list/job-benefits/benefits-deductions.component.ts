import { Component, Input, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { SALARY_BENEFITS, SALARY_BENEFITS_TYPES } from '@shared/constants/general';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { Benefit } from '@shared/models/job-benefit.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-benefits-deductions',
	templateUrl: './benefits-deductions.component.html',
	styleUrls: ['./benefits-deductions.component.scss'],
})
export class JobBenefitsComponent implements OnInit, OnChanges {
	@Input() selectedTab = 'all';
	@Input() benefitsList!: Benefit[][];
	websiteSettings!: WebsiteSettings;
	isSiteEmployer = false;
	SALARY_BENEFITS_TYPES = SALARY_BENEFITS_TYPES;
	SALARY_BENEFITS_TYPES_LIST = SALARY_BENEFITS;
	currentLanguage = '';
	defaultCurrency = '';
	benifitNotFound = false;
	benefitTypesArray: string[] = [];

	constructor(private currentUserService: CurrentUserService) {}

	ngOnInit(): void {
		this.selectedTab = 'all' || this.selectedTab;
		console.log(this.selectedTab);
		this.benefitTypesArray = Object.keys(SALARY_BENEFITS_TYPES).filter((type: string) => {
			return (
				type.toLowerCase() !== SALARY_BENEFITS_TYPES.COMBINED ||
				this.currentUserService.hasPermission(ADMIN_ROLES.SALARY_BENEFITS_COMBINED)
			);
		});
		this.checkForMessageDisplay();
	}

	ngOnChanges(changes: SimpleChanges): void {
		// Check for changes to selectedTab or benefitsList
		if (changes.selectedTab || changes.benefitsList) {
			this.checkForMessageDisplay();
		}
	}

	selectTab(tab: string): void {
		this.selectedTab = tab; // Update the selected tab
		this.checkForMessageDisplay(); // Check for any messages to display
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

		this.benifitNotFound = !hasMatchingData; // Set benefit not found status
	}
}
