import { Component, Input, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { JobSeeker } from '@shared/models/applicant';
import { DropdownListItem } from '@shared/models/dropdown-list-item.model';
import { Profile } from '@shared/models/profile.model';

@Component({
	selector: 'hyr-internal-database-section',
	templateUrl: './internal-database-section.component.html',
	styleUrls: ['./internal-database-section.component.scss'],
})
export class InternalDatabaseSectionComponent implements OnInit {
	@Input() candidateData!: JobSeeker | Profile;
	@Input() isProfile = true;
	latestProject = '';
	latestKeyTalent = '';
	latestPerformanceResult = '';
	latestBaseSalary: number | undefined;
	latestRecommendation: boolean | undefined;
	sector = '';
	functionalArea = '';
	status = '';
	latestPosition = '';

	constructor(private translateService: TranslateService) {}

	ngOnInit(): void {
		this.prepareInternalDatabaseInformation();
		this.prepareSectorAndFunctionalAreaInformation();
	}

	prepareInternalDatabaseInformation(): void {
		const currentLang = this.translateService.currentLang.toUpperCase();
		const jobDetails = this.candidateData.internal_database_fields?.job_details;
		if (jobDetails && jobDetails.length) {
			jobDetails.sort(
				(item1, item2) =>
					new Date(item2.time?.from as any).getTime() - new Date(item1.time?.from as any).getTime(),
			);
			const latestJobDetailsItem = jobDetails[0];
			this.latestProject = latestJobDetailsItem.project_name || '';
			this.latestRecommendation = latestJobDetailsItem.recommendation;
		}

		const keyTalents = this.candidateData.internal_database_fields?.key_talents;
		if (keyTalents && keyTalents.length) {
			keyTalents.sort((talent1, talent2) => (talent2.year as any) - (talent1.year as any));
			this.latestKeyTalent = keyTalents[0].key_talent?.translations
				? keyTalents[0].key_talent?.translations[currentLang]?.name
				: '';
			this.latestPerformanceResult = keyTalents[0].performance_result?.translations
				? keyTalents[0].performance_result?.translations[currentLang]?.name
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
		this.status = statusTranslations ? statusTranslations[currentLang]?.name : '';
	}

	prepareSectorAndFunctionalAreaInformation(): void {
		const currentLang = this.translateService.currentLang.toUpperCase();

		const sectorExperience = (this.candidateData.sector_experience as any) as DropdownListItem;
		if (sectorExperience?.translations) {
			this.sector =
				sectorExperience.translations[currentLang]?.job_seeker ||
				sectorExperience.translations[currentLang]?.job_post;
		}

		const functionalArea = (this.candidateData.functional_area as any) as DropdownListItem;
		if (functionalArea?.translations) {
			this.functionalArea =
				functionalArea.translations[currentLang]?.job_seeker ||
				functionalArea.translations[currentLang]?.job_post;
		}

		const workExperienceSorted = this.candidateData.work_experiences.sort(
			(item1, item2) => new Date(item2.start_date).getTime() - new Date(item1.start_date).getTime(),
		);
		this.latestPosition = workExperienceSorted[0]?.job;
	}
}
