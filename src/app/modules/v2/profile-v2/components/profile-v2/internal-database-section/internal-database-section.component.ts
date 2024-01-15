import { Component, Input, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { JobSeeker } from '@shared/models/applicant';
import { Profile } from '@shared/models/profile.model';

@Component({
	selector: 'hyr-internal-database-section',
	templateUrl: './internal-database-section.component.html',
	styleUrls: ['./internal-database-section.component.scss'],
})
export class InternalDatabaseSectionComponent implements OnInit {
	@Input() candidateData!: JobSeeker | Profile;
	@Input() isProfile = true;
	currentLang = '';
	latestProject = '';
	latestKeyTalent = '';
	latestPerformanceResult = '';
	latestBaseSalary: number | undefined;
	latestRecommendation: boolean | undefined;
	duty = '';
	status = '';
	latestPosition = '';
	latestFunction = '';

	constructor(private translateService: TranslateService) {}

	ngOnInit(): void {
		this.currentLang = this.translateService.currentLang.toUpperCase();
		this.prepareInternalDatabaseInformation();
	}

	prepareInternalDatabaseInformation(): void {
		const jobDetails = this.candidateData.internal_database_fields?.job_details;
		if (jobDetails && jobDetails.length) {
			const currentJobDetailsItem = jobDetails[jobDetails.length - 1];
			this.latestProject = currentJobDetailsItem.project_name || '';
			this.latestRecommendation = currentJobDetailsItem.recommendation;
			this.latestFunction = currentJobDetailsItem.function || '';
			this.latestPosition = currentJobDetailsItem.position || '';
			this.duty = currentJobDetailsItem.duty || '';
		}

		const keyTalents = this.candidateData.internal_database_fields?.key_talents;
		if (keyTalents && keyTalents.length) {
			keyTalents.sort((talent1, talent2) => (talent2.year as any) - (talent1.year as any));
			this.latestKeyTalent = keyTalents[0].key_talent?.translations
				? keyTalents[0].key_talent?.translations[this.currentLang]?.name
				: '';
			this.latestPerformanceResult = keyTalents[0].performance_result?.translations
				? keyTalents[0].performance_result?.translations[this.currentLang]?.name
				: '';
		}

		const compensationAndBenefits = this.candidateData.internal_database_fields?.compensations_benefits;
		if (compensationAndBenefits && compensationAndBenefits.length) {
			compensationAndBenefits.sort(
				(item1, item2) =>
					new Date(item2.time?.from as any).getTime() - new Date(item1.time?.from as any).getTime(),
			);
			const latestCompensationAndBenefit = compensationAndBenefits[0];
			this.latestBaseSalary = latestCompensationAndBenefit.base_pay;
		}

		const statusTranslations = this.candidateData.internal_database_fields?.additional_info?.current_status
			?.translations;
		this.status = statusTranslations ? statusTranslations[this.currentLang]?.name : '';
	}
}
