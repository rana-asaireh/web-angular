import { Component, Input, OnInit, Output, EventEmitter, ViewChild, SimpleChanges, OnChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { JobPost, Status } from '@shared/models/job-post-item.model';
import { JobPostListService } from '../../job-post-list.service';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ActivatedRoute, Router } from '@angular/router';
import { Datepicker } from '@shared/components/form-inputs/components/datepicker/datepicker';
import { TranslateService } from '@ngx-translate/core';
import { ShareToAgencyModalComponent } from '../../../../../agency/share-to-agency-modal/share-to-agency-modal.component';
import { AgencyService } from '../../../../../agency/services/agency.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { getDifferenceInMS } from '@shared/utilities/dates';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { ShareWithJobProvidersModalComponent } from '../../share-with-job-providers-modal/share-with-job-providers-modal.component';
import { ShareJobWithProviderResponseModalComponent } from '../../share-job-with-provider-response-modal/share-job-with-provider-response-modal.component';
import { ShareJobRequestModel } from '@shared/models/job-posting-service.model';
import { Stage } from '@shared/models/stages.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ADMIN_ROLES, FIXED_ROLES } from '@shared/constants/roles';

import { JOBS_TABS, JOB_STATUS } from '@shared/constants/jobs';
import { JobActionsComponent } from '@v2/jobs-v2/job-actions/job-actions.component';
import { InfoSectionCard } from '@shared/models/info-section-card.model';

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
	@Output() reloadJobPost: EventEmitter<JobPost> = new EventEmitter();

	@ViewChild('expiryDateModal') expiryDateModal: any;

	status!: Status;
	shareToAgencyModalReference: NgbModalRef | null = null;
	id = '';
	actions: any[] = [];
	expiryDateForm: FormGroup = new FormGroup({});
	expiryDate!: Datepicker;
	public nominationSectionCollapsed = true;
	numberOfDaysOpen = 0;
	agenciesString = '';
	document = document;
	lastStage = '';
	canSeeApplications = false;
	lang!: string;

	numberOfVacanciesCardInfoSchema!: InfoSectionCard;
	numberOfClosedVacanciesCardInfoSchema!: InfoSectionCard;

	numberOfViewsCardInfoSchema!: InfoSectionCard;
	numberOfApplicationsCardInfoSchema!: InfoSectionCard;
	ApplicationRatioCardInfoSchema!: InfoSectionCard;
	numberOfDaysOpenCardInfoSchema!: InfoSectionCard;

	constructor(
		private jobPostListService: JobPostListService,
		private modalService: NgbModal,
		private route: ActivatedRoute,
		private router: Router,
		private translate: TranslateService,
		private agencyService: AgencyService,
		private toastService: ToastService,
		private currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {
		this.id = this.jobPost._id;
		this.calculateNumberOfDayOpen();
		this.lang = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.init();
		this.lastStage =
			this.jobPost?.stages_clone?.find((stage: Stage) => stage._id === this.jobPost.last_stage?._id)?.name || '';

		this.numberOfVacanciesCardInfoSchema = {
			label: 'man_power_plan.no_of_vacancies',
			value: this.jobPost.basic_details.number_of_vacancies,
			alignItems: 'align-items-start',
			bgColor: 'bg-fade',
		};
		this.numberOfClosedVacanciesCardInfoSchema = {
			label: 'man_power_plan.closed_vacancies',
			value: this.jobPost?.closed_vacancies || 0,
			alignItems: 'align-items-start',
			bgColor: 'bg-fade',
		};

		this.numberOfViewsCardInfoSchema = {
			label: 'man_power_plan.no_of_views',
			value: this.jobPost?.views || 0,
			alignItems: 'align-items-start',
			bgColor: 'bg-fade',
		};

		this.numberOfApplicationsCardInfoSchema = {
			label: 'man_power_plan.no_of_applications',
			value: this.jobPost?.applicants_count || 0,
			alignItems: 'align-items-start',
			bgColor: this.canSeeApplications ? 'bg-primary' : 'bg-fade',
			labelColor: this.canSeeApplications ? 'text-white' : 'text-color',
			valueColor: this.canSeeApplications ? 'text-white' : 'text-color',
		};

		this.ApplicationRatioCardInfoSchema = {
			label: 'man_power_plan.application_ratio',
			value: this.jobPost?.closed_vacancies || 0,
			alignItems: 'align-items-start',
			bgColor: 'bg-fade',
		};

		this.numberOfDaysOpenCardInfoSchema = {
			label: 'man_power_plan.no_of_days_open',
			value: this.numberOfDaysOpen,
			alignItems: 'align-items-start',
			bgColor: 'bg-fade',
		};
	}

	ngOnChanges(simpleChanges: SimpleChanges): void {
		if (simpleChanges.jobPost.currentValue) {
			this.lastStage =
				simpleChanges.jobPost.currentValue.stages_clone?.find(
					(stage: Stage) => stage._id === this.jobPost.last_stage?._id,
				)?.name || '';
		}
	}

	init(): void {
		this.agenciesString = this.getAgenciesString(this.jobPost);
		this.canSeeApplications =
			this.currentUserService.hasFixedRole(FIXED_ROLES.hiring_manager.key) ||
			this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key) ||
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_APPLICATION_LIST);
	}

	getStatus(): void {
		const status_history = this.jobPost.status_history;
		if (status_history.length !== 0) {
			this.status = status_history[status_history.length - 1].status;
		}
	}

	loadJobPost(): void {
		this.jobPostListService.getJobPostById(this.id).subscribe((data: any) => {
			this.jobPost = data as JobPost;
			this.init();
		});
	}

	openJobPostSubmit(): void {
		this.router.navigate(['/admin/man-power-plan/edit-vacancy/', this.id]);
	}

	shareToAgency(): void {
		this.shareToAgencyModalReference = this.modalService.open(ShareToAgencyModalComponent, { centered: true });
		this.shareToAgencyModalReference.componentInstance.jobPostId = this.jobPost._id;

		this.shareToAgencyModalReference.result.then(
			(data: any) => {
				this.agencyService.shareJobToAgency(this.id, data.agencies).subscribe(() => {
					this.toastService.show(this.translate.instant('agency.job_shared_successfully'), {
						classname: 'bg-success text-light',
					});
					this.reloadJobPost.emit();
				});
			},
			() => {},
		);
	}

	shareWithJobProvider(): void {
		const modalReference = this.modalService.open(ShareWithJobProvidersModalComponent, { centered: true });
		modalReference.componentInstance.jobPostId = this.jobPost._id;
		modalReference.componentInstance.jobExternalShares = this.jobPost.external_shares;
		modalReference.result.then(
			responses => {
				this.openShareWithJobProviderResponseModal(responses);
			},
			() => {},
		);
	}

	openShareWithJobProviderResponseModal(responses: ShareJobRequestModel[]): void {
		const modalReference = this.modalService.open(ShareJobWithProviderResponseModalComponent, {
			centered: true,
			scrollable: true,
			windowClass: 'modal-dialog-scrollable',
		});
		modalReference.componentInstance.responses = responses;
		modalReference.result.then(
			() => {
				this.reloadJobPost.emit();
			},
			() => {
				this.reloadJobPost.emit();
			},
		);
	}

	makeModalFullWidth(): void {
		// i have to do so, there is no way to change modal size after creating it
		const modalWindowElement = document.querySelector('.jop-post-modal')?.querySelector("[role='document']");
		modalWindowElement?.classList.add('modal-w-full');
	}

	clearRouteParameters(params: string): void {
		this.router.navigate([], {
			relativeTo: this.route,
			queryParams: { [params]: undefined },
			queryParamsHandling: 'merge',
		});
	}

	// preform an action on job post like: approve, publish or cancel
	actOnJob(action: string, expiryDate?: string, params?: any): void {
		this.jobPostListService
			.performAction(this.jobPost._id, action, { expiry_date: expiryDate }, params)
			.subscribe(() => {
				this.loadJobPost();
			});
	}

	showDetails(): void {
		this.router.navigate(['admin/man-power-plan/details', { jobPostId: this.jobPost._id }]);
	}

	getAgenciesString(jobPost: JobPost): string {
		const arr: string[] = [];
		jobPost.shared_with?.forEach(agency => {
			arr.push(agency.agency?.name || '');
		});
		return arr.join(', ');
	}

	get closedVacancies(): number {
		return this.jobPost?.closed_vacancies || 0;
	}

	canShareJob(): void {
		const allShareOptionsOff = Object.values(this.websiteSettings.social_media).every(
			shareOption => shareOption === false,
		);
		if (allShareOptionsOff) {
			this.actions = this.jobPostListService.canShareJob(this.actions);
		}
	}

	calculateNumberOfDayOpen(): void {
		let isPreviousPublishedJobIsActive = false;
		let publishedActiveDate = new Date();
		const MS_PER_DAY = 1000 * 60 * 60 * 24;

		for (const status of this.jobPost.status_history) {
			if (status.status.name === JOB_STATUS.PUBLISHED_ACTIVE) {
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

	jobPostUpdated(): void {
		this.loadJobPost();
	}

	openModal(jobPost: JobPost): void {
		const modal = this.modalService.open(JobActionsComponent, { size: 'sm' });
		modal.componentInstance.type = JOBS_TABS.PUBLISHED_JOBS;
		modal.componentInstance.jobPost = jobPost;
		modal.componentInstance.websiteSettings = this.websiteSettings;
		modal.result.then((result: { action: string; jobPost: JobPost; requestJob: boolean }) => {
			if (result.action === 'update') {
				this.jobPostUpdated();
			} else if (result.action === 'editJob') {
				this.openJobPostSubmit();
			}
			// else if (result?.action === 'openModal' && result.jobPost) {
			// 	this.openDetails(result.jobPost);
			// }
		});
	}
}
