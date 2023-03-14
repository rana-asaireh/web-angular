import { Component, Input, OnInit } from '@angular/core';
import { LANGUAGE } from '@shared/constants/website-settings';
import { JobSeeker } from '@shared/models/applicant';
import { Education } from '@shared/models/education.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-career-fair-event-candidate-item',
	templateUrl: './career-fair-event-candidate-item.component.html',
	styleUrls: ['./career-fair-event-candidate-item.component.scss'],
})
export class CareerFairEventCandidateItemComponent implements OnInit {
	@Input() jobseeker!: JobSeeker;
	currentLanguage!: string;
	fieldsValues: { label: string; value: string }[] = [];

	constructor(private currentUserService: CurrentUserService) {}

	ngOnInit(): void {
		this.currentLanguage = this.currentUserService.getCurrentLanguage()?.toUpperCase() || LANGUAGE.EN;
		this.formatJobseekerDisplayData();
	}

	formatJobseekerDisplayData(): void {
		this.fieldsValues = [
			{
				label: 'email',
				value: this.jobseeker.email,
			},
			{
				label: 'mobile_number',
				value: this.jobseeker.mobile_number,
			},
			{
				label: 'nationality',
				value:
					this.jobseeker.nationality?.translations?.[this.currentLanguage]?.job_seeker ||
					this.jobseeker.nationality?.job_seeker ||
					'',
			},
			{
				label: 'gender',
				value:
					this.jobseeker.gender?.translations?.[this.currentLanguage]?.job_seeker ||
					this.jobseeker.gender?.job_seeker ||
					'',
			},
			{
				label: 'experience_level',
				value:
					this.jobseeker.experience_level?.translations?.[this.currentLanguage]?.job_seeker ||
					this.jobseeker.experience_level?.job_seeker ||
					'',
			},
			{
				label: 'field_of_study',
				value: this.jobseeker.education_information
					?.filter((education: Education) => education.field_of_study)
					?.map((education: Education) => {
						return (
							education.field_of_study?.translations?.[this.currentLanguage]?.job_seeker ||
							education.field_of_study?.job_seeker ||
							''
						);
					})
					.join(', '),
			},
		];
	}

	viewCandidateProfile(): void {
		window.open(`/admin/talent-acquisition/candidate-search/profile/${this.jobseeker._id}`);
	}
}
