import { Component, Input, OnInit, Output, EventEmitter, ViewChild, SimpleChanges, OnChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { JobAction, JobPost, Status } from '@shared/models/job-post-item.model';
import { JobPostListService } from '../../job-post-list.service';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ActivatedRoute, Router } from '@angular/router';
import { Datepicker } from '@shared/components/form-inputs/components/datepicker/datepicker';
import { formatDate } from '@angular/common';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { TranslateService } from '@ngx-translate/core';
import { ShareToAgencyModalComponent } from '../../../../../agency/share-to-agency-modal/share-to-agency-modal.component';
import { AgencyService } from '../../../../../agency/services/agency.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { getDifferenceInMS } from '@shared/utilities/dates';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { ShareWithJobProvidersModalComponent } from '../../share-with-job-providers-modal/share-with-job-providers-modal.component';
import { ShareJobWithProviderResponseModalComponent } from '../../share-job-with-provider-response-modal/share-job-with-provider-response-modal.component';
import { ShareJobRequestModel } from '@shared/models/job-posting-service.model';
import { CloseJobPostModalComponent } from '../../close-job-post-modal/close-job-post-modal.component';
import { Stage } from '@shared/models/stages.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { downloadFile } from '@shared/utilities/download-file';
import { apiPaths } from '@shared/api-paths';
import { TalentAcquisitionService } from 'src/app/modules/admin/talent-acquisition/services/talent-acquisition.service';
import { ADMIN_ROLES, FIXED_ROLES, FIXED_ROLES_KEYS } from '@shared/constants/roles';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { JOB_POST_ITEM_ACTIONS, JOB_STATUS } from '@shared/constants/jobs';
import { LocalStorageService } from '@shared/services/local-storage/local-storage.service';
import { ExportApplicationModalComponent } from '../../job-actions/generate-report-modal/export-application-modal.component';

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
	lastStageName = '';
	canSeeApplications = false;
	lang!: string;
	constructor(
		private inputsGenerator: InputsGeneratorService,
		private jobPostListService: JobPostListService,
		private modalService: NgbModal,
		private route: ActivatedRoute,
		private router: Router,
		private translate: TranslateService,
		private agencyService: AgencyService,
		private toastService: ToastService,
		private currentUserService: CurrentUserService,
		private talentAcquisitionService: TalentAcquisitionService,
		private localStorageService: LocalStorageService,
	) {}

	ngOnInit(): void {
		this.id = this.jobPost._id;
		this.calculateNumberOfDayOpen();
		this.lang = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.init();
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
		this.getStatus();
		this.actions = this.jobPostListService.filterActionsBasedOnJobPostStatus(this.status?.name);
		if (!this.currentUserService.isDefaultSystem()) {
			this.actions = this.actions.filter(action => action.key !== JOB_POST_ITEM_ACTIONS.SHARE_TO_AGENCY);
		}
		this.canShareJob();
		this.canCopyJob();
		this.agenciesString = this.getAgenciesString(this.jobPost);
		this.canSeeApplications =
			(this.websiteSettings.show_applications_by_hiring_manager &&
				this.currentUserService.hasFixedRole(FIXED_ROLES.hiring_manager.key)) ||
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
						delay: TOAST_DEFAULT_DELAY,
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
		const queryParams = this.route.snapshot.queryParams;
		this.localStorageService.setLocalStorageItem('path', location.pathname);
		this.localStorageService.setLocalStorageItem('queryParams', JSON.stringify(queryParams));
		this.router.navigate(['admin/man-power-plan/details', { jobPostId: this.jobPost._id }]);
	}

	performAction(action: any): void {
		if (action.key === JOB_POST_ITEM_ACTIONS.DETAILS) {
			if (
				this.websiteSettings?.show_full_job_details &&
				this.currentUserService.hasFixedRole(FIXED_ROLES_KEYS.HIRING_MANAGER)
			) {
				this.openJobPostSubmit();
			} else {
				this.showDetails();
			}
		} else if (action.key === JOB_POST_ITEM_ACTIONS.RE_OPEN_JOB) {
			this.openExpiryDateModal(action);
		} else if (action.key === JOB_POST_ITEM_ACTIONS.MODIFY_JOB) {
			this.openJobPostSubmit();
		} else if (action.key === JOB_POST_ITEM_ACTIONS.SHARE_TO_AGENCY) {
			this.shareToAgency();
		} else if (action.key === JOB_POST_ITEM_ACTIONS.COPY_JOB_POST) {
			this.jobPostListService.copyJobPostAction(this.id);
		} else if (action.key === JOB_POST_ITEM_ACTIONS.SHARE_WITH_JOB_PROVIDER) {
			this.shareWithJobProvider();
		} else if (action.key === JOB_POST_ITEM_ACTIONS.CLOSE_JOB) {
			this.openCloseJobPostModal();
		} else if (action.key === JOB_POST_ITEM_ACTIONS.EXPORT_APPLICATIONS) {
			this.exportApplications();
		} else if (action.key === JOB_POST_ITEM_ACTIONS.GENERATE_REPORT) {
			this.generateReport();
		} else {
			this.openConfirmation(action);
		}
	}

	exportApplications(): void {
		let params = {
			job_post: this.jobPost._id,
		};
		const exportApplicationModal = this.modalService.open(ExportApplicationModalComponent);
		exportApplicationModal.componentInstance.jobPostId = this.jobPost._id;
		exportApplicationModal.result
			.then(result => {
				params = { ...params, ...result };
				this.talentAcquisitionService.exportApplications(params).subscribe(
					() => {
						this.toastService.show(
							this.translate.instant(
								'man_power_plan.the_application_list_report_will_be_sent_to_your_email',
							),
							{
								classname: 'bg-success text-light',
								delay: TOAST_DEFAULT_DELAY,
							},
						);
					},
					() => {
						this.toastService.show(
							this.translate.instant('man_power_plan.the_application_list_report_failed'),
							{
								classname: 'bg-danger text-light',
								delay: TOAST_DEFAULT_DELAY,
							},
						);
					},
				);
			})
			.catch(() => {});
		return;
	}

	generateReport(): void {
		this.jobPostListService.generateJobReport(this.id).subscribe((data: { file_key: string }) => {
			downloadFile(apiPaths.files.getFile.replace('{file_key}', data.file_key), data.file_key);
		});
	}

	openConfirmation(action: any): void {
		const modalReference = this.modalService.open(ModalComponent, { ariaLabelledBy: 'modal-basic-title' });
		modalReference.componentInstance.body = this.translate.instant(action.confirmationLabel);
		modalReference.result
			.then(() => {
				// perform action on job
				this.actOnJob(action.key);
			})
			.catch(() => {});
	}

	openExpiryDateModal(action: any): void {
		const today = new Date();
		const expiryDate = new Date(this.jobPost.extra_details?.expiry_date || '');
		if (today < expiryDate) {
			// if the job is not expired yet open it, else open expiry date modal
			this.openConfirmation(action);
			return;
		}
		this.initExpiryDateForm();
		this.modalService.open(this.expiryDateModal, { ariaLabelledBy: 'modal-basic-title' }).result.then(
			() => {
				const value = this.expiryDateForm.value.expiryDate;
				const date = new Date(value.year, value.month - 1, value.day);
				const formattedDate = formatDate(date, 'yyyy-MM-dd', 'en-US');
				this.actOnJob('re_open_job', formattedDate);
			},
			() => {},
		);
	}

	initExpiryDateForm(): void {
		const oldExpiryDate = new Date(this.jobPost.extra_details?.expiry_date || '');
		const today = new Date();
		let maxDate: any;
		const minValue: any = {};
		if (oldExpiryDate > today) {
			maxDate = oldExpiryDate;
		} else {
			maxDate = today;
		}
		maxDate.setDate(maxDate.getDate() + 1);
		minValue.day = maxDate.getDate();
		minValue.month = maxDate.getMonth() + 1;
		minValue.year = maxDate.getFullYear();
		this.expiryDate = new Datepicker({
			key: 'expiryDate',
			label: '',
			value: minValue,
			placeholder: '',
			validation: { required: true, min: minValue },
			config: {
				hideTopLabel: true,
			},
		});
		this.expiryDateForm = new FormGroup({});
		this.expiryDateForm.addControl('expiryDate', this.inputsGenerator.generateFormControl(this.expiryDate));
	}

	getAgenciesString(jobPost: JobPost): string {
		const arr: string[] = [];
		jobPost.shared_with?.forEach(agency => {
			arr.push(agency.agency?.name || '');
		});
		return arr.join(', ');
	}

	openCloseJobPostModal(): void {
		const modalReference = this.modalService.open(CloseJobPostModalComponent);
		modalReference.result.then(
			sendEmail => {
				// perform action on job
				this.actOnJob(JOB_POST_ITEM_ACTIONS.CLOSE_JOB, undefined, { send_email: sendEmail });
			},
			() => {},
		);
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
	canCopyJob(): void {
		if (
			this.currentUserService.isHiringManager() &&
			!this.currentUserService.isSuperAdmin() &&
			!this.currentUserService.isSiteEmployer() &&
			!this.websiteSettings?.edit_job_on_request
		) {
			this.actions = this.actions.filter((action: JobAction) => {
				return action.key !== JOB_POST_ITEM_ACTIONS.COPY_JOB_POST;
			});
		}
	}
}
