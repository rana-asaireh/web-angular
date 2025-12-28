import { Component, Input, OnInit } from '@angular/core';
import { TalentAcquisitionService } from '@modules/admin/talent-acquisition/services/talent-acquisition.service';
import { FiltersV2Service } from '@modules/v2/search/services/filters-v2.service';
import { ApplicantsWeightedForm } from '@shared/models/applicant';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-all-applicants-weighted-score-modal',
	templateUrl: './all-applicants-weighted-score-modal.component.html',
	styleUrls: ['./all-applicants-weighted-score-modal.component.scss'],
})
export class AllApplicantsWeightedScoreModalComponent implements OnInit {
	@Input() jobPostId = '';
	isLoading = false;
	modalSchema = {
		title: 'talent_acquisition.all_applicants_scores',
		isSubmitButtonShown: false,
	};
	queryParams = {
		page: 1,
		sort: 'total_score:desc',
	};
	applicantsList!: ApplicantsWeightedForm;
	currentUserLanguage = '';

	constructor(
		private talentAcquisitionService: TalentAcquisitionService,
		public filtersV2Service: FiltersV2Service,
		private currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {
		this.loadAllApplicantsScores();
		this.currentUserLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
	}

	loadAllApplicantsScores(): void {
		this.isLoading = true;
		this.talentAcquisitionService
			.getApplicantsWeightedFormsScores({ job_post: this.jobPostId, ...this.queryParams })
			.subscribe(response => {
				this.isLoading = false;
				this.applicantsList = response;
			});
	}

	changePage(page: number): void {
		this.queryParams.page = page;
		this.loadAllApplicantsScores();
	}
}
