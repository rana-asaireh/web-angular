import { Component, Input, OnInit } from '@angular/core';
import { JobSeeker } from '@shared/models/applicant';
import { Admin, JobPostGETModel } from '@shared/models/job-post.model';
import { TranslateFieldService } from '@shared/services/translations/translate-field.service';
import { Router } from '@angular/router';
import { USER_TYPES } from '@shared/constants/users';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-shared-approve-job-info',
	templateUrl: './shared-approve-job-info.component.html',
	styleUrls: ['./shared-approve-job-info.component.scss'],
})
export class SharedApproveJobInfoComponent implements OnInit {
	@Input() jobPost!: JobPostGETModel;
	@Input() approver!: Admin | JobSeeker;
	@Input() showJustLastOrgUnit = true;
	currentUserLanguage = '';
	numberOfVacanciesStillOpen!: number;

	constructor(
		private translateFieldService: TranslateFieldService,
		private router: Router,
		private currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {
		this.currentUserLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.numberOfVacanciesStillOpen =
			this.jobPost?.basic_details?.number_of_vacancies - this.jobPost?.closed_vacancies <= 0
				? 0
				: this.jobPost?.basic_details?.number_of_vacancies - this.jobPost?.closed_vacancies;
	}

	getFieldTranslation(item: any): string {
		return this.translateFieldService.translateField(item, 'name');
	}

	navigateUser(): void {
		this.router.navigateByUrl(
			this.currentUserService.getUserType() === USER_TYPES.JOB_SEEKER &&
				this.approver?.type === USER_TYPES.JOB_SEEKER
				? '/job-seeker/jobs/details/'
				: 'admin/man-power-plan/job-details/' + this.jobPost._id + ';approval=true',
		);
	}
}
