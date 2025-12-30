import { Component, Input, OnInit, Output, EventEmitter, ViewChild, SimpleChanges, OnChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { JobPost, Status } from '@shared/models/job-post-item.model';
import { JobPostListService } from '../../job-post-list.service';
import { getDifferenceInMS } from '@shared/utilities/dates';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { Stage } from '@shared/models/stages.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { JOBS_TABS, JOB_STATUS } from '@shared/constants/jobs';
import { InfoSectionCard } from '@shared/models/info-section-card.model';
import { OrgStructureService } from 'src/app/modules/admin/org-structure/service/org-structure.service';
import { OTHER_ID_CANCELLATION_REASONS, INPUT_ACTION, NUMBER_ROUND_1_DIGITS } from '@shared/constants/general';
import { LINKEDIN_SERVICE_ACTIONS } from '@shared/constants/job-posting-service';
import { getFieldTranslationPipe } from '@shared/pipes/get-field-translation.pipe';

@Component({
	selector: 'hyr-published-post-item',
	templateUrl: './published-post-item.component.html',
	styleUrls: ['./published-post-item.component.scss'],
})
export class PublishedPostItemComponent implements OnInit, OnChanges {
	@Input() jobPost!: JobPost;
	@Input() form: FormGroup = new FormGroup({});
	@Input() websiteSettings!: WebsiteSettings;
	@Output() deleteJobPostItem: EventEmitter<JobPost> = new EventEmitter();
	@Output() loadPublishedPosts: EventEmitter<JobPost> = new EventEmitter();
	@ViewChild('expiryDateModal') expiryDateModal: any;
	status!: Status;
	id = '';
	actions: any[] = [];
	public nominationSectionCollapsed = true;
	numberOfDaysOpen = 0;
	agencies: string[] = [];
	document = document;
	lastStageName = '';
	canSeeApplications = false;
	currentLanguage = '';
	numberOfApplicationsCardInfoSchema!: InfoSectionCard;
	hiringManagers: string[] = [];
	businessPartners: string[] = [];
	type = JOBS_TABS.PUBLISHED_JOBS;
	jobPostingServices: string[] = [];
	isShowPinIcon = false;
	applicationRatio = 0;
	NUMBER_ROUND_1_DIGITS = NUMBER_ROUND_1_DIGITS;
	LINKEDIN_SERVICE_ACTIONS = LINKEDIN_SERVICE_ACTIONS;
	OTHER_ID_CANCELLATION_REASONS = OTHER_ID_CANCELLATION_REASONS;
	constructor(
		private jobPostListService: JobPostListService,
		private currentUserService: CurrentUserService,
		private orgStructureService: OrgStructureService,
		private getFieldTranslation: getFieldTranslationPipe,
	) {}

	ngOnInit(): void {
		this.id = this.jobPost._id;
		this.calculateNumberOfDayOpen();
		this.currentLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.init();

		this.numberOfApplicationsCardInfoSchema = {
			label: 'man_power_plan.no_of_applications',
			value: this.jobPost?.applicants_count || 0,
			isActive: this.canSeeApplications,
			isFade: !this.canSeeApplications,
			isCenter: false,
		};
		this.lastStageName = this.getLastStageName(this.jobPost);
	}

	ngOnChanges(simpleChanges: SimpleChanges): void {
		if (!!simpleChanges.jobPost?.currentValue) {
			this.lastStageName = this.getLastStageName(this.jobPost);
		}
	}

	getLastStageName(jobPost: JobPost): string {
		const lastStage = jobPost?.stages_clone?.find((stage: Stage) => stage._id === this.jobPost.last_stage?._id);
		return lastStage?.translations?.[this.currentLanguage]?.name || lastStage?.name || '';
	}

	init(): void {
		this.isShowPinIcon = this.currentUserService.isSuperAdmin() || this.currentUserService.isRecruiter();
		this.hiringManagers = this.orgStructureService.fillHiringMangers(this.jobPost);
		this.businessPartners = this.orgStructureService.fillBusinessPartners({ jobPost: this.jobPost });
		this.agencies = this.getAgencies(this.jobPost);
		this.jobPostingServices = this.getJobPostingServices();
		this.canSeeApplications = this.jobPostListService.canSeeApplications({
			showApplicationsByHiringManager: this.websiteSettings.show_applications_by_hiring_manager,
		});
		this.calculateApplicationRatio();
	}

	calculateApplicationRatio(): void {
		this.applicationRatio = this.jobPost?.views
			? ((this.jobPost?.applicants_count - (this.jobPost?.uploaded_applicants_count || 0)) /
					this.jobPost?.views) *
			  100
			: 0;
	}

	loadJobPost(): void {
		this.jobPostListService.getJobPostById(this.id).subscribe((data: any) => {
			this.jobPost = data as JobPost;
			this.init();
		});
	}

	getJobPostingServices(): string[] {
		return this.jobPost.external_shares?.map(jobPostingService => jobPostingService.with) || [];
	}

	showDetails(): void {
		this.jobPostListService.showJobDetailsButtonClicked({
			canShowFullJobDetails: this.websiteSettings?.show_full_job_details,
			jobPostId: this.jobPost._id,
		});
	}

	getAgencies(jobPost: JobPost): string[] {
		return jobPost.shared_with?.map(agency => agency.agency?.name).filter(name => !!name) ?? [];
	}

	calculateNumberOfDayOpen(): void {
		let isPreviousPublishedJobIsActive = false;
		let publishedActiveDate = new Date();
		const MS_PER_DAY = 1000 * 60 * 60 * 24;

		for (const status of this.jobPost.status_history) {
			if (status?.status?.name === JOB_STATUS.PUBLISHED_ACTIVE) {
				publishedActiveDate = new Date(status.at);
				isPreviousPublishedJobIsActive = true;
			} else if (isPreviousPublishedJobIsActive) {
				this.numberOfDaysOpen += getDifferenceInMS(publishedActiveDate, new Date(status.at));
				isPreviousPublishedJobIsActive = false;
			}
		}
		if (isPreviousPublishedJobIsActive) {
			this.numberOfDaysOpen += getDifferenceInMS(publishedActiveDate, new Date());
		}

		this.numberOfDaysOpen = // if more than 60% of the day passed , ceil the last result , else floor it
			this.numberOfDaysOpen % MS_PER_DAY >= MS_PER_DAY * 0.6
				? Math.ceil(this.numberOfDaysOpen / MS_PER_DAY)
				: Math.floor(this.numberOfDaysOpen / MS_PER_DAY);

		// make open jobs equal 1 when open job
		if (this.numberOfDaysOpen === 0) {
			this.numberOfDaysOpen = 1;
		}
	}

	jobPostActionClicked(result: {
		action: string;
		jobPost?: JobPost;
		requestJob?: boolean;
		isReloadListOnSuccess?: boolean;
	}): void {
		if (result.isReloadListOnSuccess) {
			this.loadPublishedPosts.emit();
			return;
		}
		if (result?.action === INPUT_ACTION.UPDATE) {
			this.loadJobPost();
		}
	}
	get cancellationReasonValue(): string {
		const status = this.jobPost.latest_status;
		if (status?.reason && status.cancellation_reason?._id === OTHER_ID_CANCELLATION_REASONS) {
			return status.reason;
		}
		return this.getFieldTranslation.transform(status.cancellation_reason);
	}
}
