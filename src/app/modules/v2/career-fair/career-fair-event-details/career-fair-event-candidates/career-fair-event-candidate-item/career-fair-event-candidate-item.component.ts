import { Component, Input, OnInit } from '@angular/core';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { TranslateService } from '@ngx-translate/core';
import { LANGUAGE } from '@shared/constants/website-settings';
import { CareerFairEvents, JobSeeker } from '@shared/models/applicant';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { FilesService } from '@shared/services/files.service';
import { ActivatedRoute } from '@angular/router';
import { JobSeekerJobsService } from '@modules/job-seeker/jobs/job-seeker-jobs.service';
import { DropdownListItem } from '@shared/models/dropdown-list-item.model';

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
	careerFairEventId = '';

	constructor(
		private currentUserService: CurrentUserService,
		private filesService: FilesService,
		private sanitizer: DomSanitizer,
		private translateService: TranslateService,
		private activatedRoute: ActivatedRoute,
		private jobSeekerJobsService: JobSeekerJobsService,
	) {}

	ngOnInit(): void {
		this.careerFairEventId = this.activatedRoute.snapshot.paramMap.get('id') || '';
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
				value: this.jobseeker.career_fair_events
					?.filter(
						({ field_of_study: fieldOfStudy, career_fair_event: careerFairEventId }: CareerFairEvents) =>
							fieldOfStudy && careerFairEventId === this.careerFairEventId,
					)
					?.map((careerFairEvents: CareerFairEvents) =>
						this.jobSeekerJobsService.getTranslatedJobSeekerValue(
							careerFairEvents.field_of_study as DropdownListItem,
						),
					)
					.join(this.translateService.instant('others.comma_v4')),
			},
		];
	}

	viewCandidateProfile(): void {
		window.open(`/admin/talent-acquisition/candidate-search/profile/${this.jobseeker._id}`);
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
