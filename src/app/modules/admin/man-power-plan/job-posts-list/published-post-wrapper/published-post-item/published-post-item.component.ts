import { Component, Input, OnInit, Output, EventEmitter, ViewChild, SimpleChanges, OnChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { JobPost, Status } from '@shared/models/job-post-item.model';
import { JobPostListService } from '../../job-post-list.service';
import { ActivatedRoute, Router } from '@angular/router';
import { getDifferenceInMS } from '@shared/utilities/dates';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { Stage } from '@shared/models/stages.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { JOBS_TABS, JOB_STATUS } from '@shared/constants/jobs';
import { InfoSectionCard } from '@shared/models/info-section-card.model';
import { OrgStructureService } from 'src/app/modules/admin/org-structure/service/org-structure.service';
import { LocalStorageService } from '@shared/services/local-storage/local-storage.service';
import { INPUT_ACTION } from '@shared/constants/general';
import { FIXED_ROLES_KEYS } from '@shared/constants/roles';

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
	lang!: string;
	numberOfApplicationsCardInfoSchema!: InfoSectionCard;
	hiringManagers: string[] = [];
	type = JOBS_TABS.PUBLISHED_JOBS;
	jobPostingServices: string[] = [];
	isShowPinIcon = false;

	constructor(
		private jobPostListService: JobPostListService,
		private route: ActivatedRoute,
		private router: Router,
		private currentUserService: CurrentUserService,
		private orgStructureService: OrgStructureService,
		private localStorageService: LocalStorageService,
	) {}

	ngOnInit(): void {
		this.id = this.jobPost._id;
		this.calculateNumberOfDayOpen();
		this.lang = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.init();

		this.numberOfApplicationsCardInfoSchema = {
			label: 'man_power_plan.no_of_applications',
			value: this.jobPost?.applicants_count || 0,
			isActive: this.canSeeApplications,
			isFade: !this.canSeeApplications,
			isCenter: false,
		};
	}

	ngOnChanges(simpleChanges: SimpleChanges): void {
		if (simpleChanges.jobPost.currentValue) {
			this.lastStageName = this.getLastStageName(this.jobPost);
		}
	}

	getLastStageName(jobPost: JobPost): string {
		const lastStage = jobPost?.stages_clone?.find((stage: Stage) => stage._id === this.jobPost.last_stage?._id);
		return lastStage?.[this.lang]?.name || lastStage?.name || '';
	}

	init(): void {
		this.isShowPinIcon = this.currentUserService.isSuperAdmin() || this.currentUserService.isRecruiter();
		this.hiringManagers = this.orgStructureService.fillHiringMangers(this.jobPost);
		this.agencies = this.getAgencies(this.jobPost);
		this.jobPostingServices = this.getJobPostingServices();
		this.canSeeApplications = this.jobPostListService.canSeeApplications({
			showApplicationsByHiringManager: this.websiteSettings.show_applications_by_hiring_manager,
		});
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
		if (
			this.websiteSettings?.show_full_job_details &&
			this.currentUserService.hasFixedRole(FIXED_ROLES_KEYS.HIRING_MANAGER)
		) {
			this.openJobPostSubmit();
		} else {
			this.jobRequisitionsSentShowDetails();
		}
	}

	jobRequisitionsSentShowDetails(): void {
		this.setPathToLocalStorage();
		this.router.navigate([`admin/man-power-plan/details`, { jobPostId: this.jobPost._id }]);
	}

	setPathToLocalStorage(): void {
		const queryParams = this.route.snapshot.queryParams;
		this.localStorageService.setLocalStorageItem('path', location.pathname);
		this.localStorageService.setLocalStorageItem('queryParams', JSON.stringify(queryParams));
	}

	openJobPostSubmit(): void {
		this.setPathToLocalStorage();
		this.router.navigate([`/admin/man-power-plan/edit-vacancy/${this.jobPost._id}`]);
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

	clickedAction(result: {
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
}
