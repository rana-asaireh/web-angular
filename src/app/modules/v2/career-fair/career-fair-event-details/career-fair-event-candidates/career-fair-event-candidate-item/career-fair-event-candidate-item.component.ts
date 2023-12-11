import { Component, Input, OnInit } from '@angular/core';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { TranslateService } from '@ngx-translate/core';
import { LANGUAGE } from '@shared/constants/website-settings';
import { JobSeeker } from '@shared/models/applicant';
import { Education } from '@shared/models/education.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { FilesService } from '@shared/services/files.service';

@Component({
	selector: 'hyr-career-fair-event-candidate-item',
	templateUrl: './career-fair-event-candidate-item.component.html',
	styleUrls: ['./career-fair-event-candidate-item.component.scss'],
})
export class CareerFairEventCandidateItemComponent implements OnInit {
	@Input() jobseeker!: JobSeeker;
	currentLanguage!: string;
	fieldsValues: { label: string; value: string }[] = [];
	profileImage: SafeUrl | undefined = undefined;
	profileImageError = false;

	constructor(
		private currentUserService: CurrentUserService,
		private filesService: FilesService,
		private sanitizer: DomSanitizer,
		private translateService: TranslateService,
	) {}

	ngOnInit(): void {
		this.currentLanguage = this.currentUserService.getCurrentLanguage()?.toUpperCase() || LANGUAGE.EN;
		this.formatJobseekerDisplayData();
		this.getProfileImage();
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
					.join(`${this.translateService.instant('others.comma')} `),
			},
		];
	}

	viewCandidateProfile(): void {
		window.open(`${getAlpha()}/admin/talent-acquisition/candidate-search/profile/${this.jobseeker._id}`);
	}

	getProfileImage(): void {
		if (this.jobseeker?.profile_picture) {
			this.filesService.getFile(this.jobseeker?.profile_picture).subscribe(res => {
				const objectURL = URL.createObjectURL(res);
				this.profileImage = this.sanitizer.bypassSecurityTrustUrl(objectURL);
			});
		}
	}
}
function getAlpha() {
	throw new Error('Function not implemented.');
}
