import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { apiPaths } from '@shared/api-paths';
import { JOBS_TABS, JOB_POST_ITEM_ACTIONS, JOB_STATUS } from '@shared/constants/jobs';
import { FIXED_ROLES_KEYS, ADMIN_ROLES } from '@shared/constants/roles';
import { Admin, JobPostGETModel } from '@shared/models/job-post.model';
import { ShareJobRequestModel } from '@shared/models/job-posting-service.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { downloadFile } from '@shared/utilities/download-file';
import { ActivatedRoute, Router } from '@angular/router';
import { CloseJobPostModalComponent } from 'src/app/modules/admin/man-power-plan/job-posts-list/close-job-post-modal/close-job-post-modal.component';
import { AddRecruiterModalComponent } from 'src/app/modules/admin/man-power-plan/job-posts-list/job-post-item/add-recruiter-modal/add-recruiter-modal.component';
import { JobPostListService } from 'src/app/modules/admin/man-power-plan/job-posts-list/job-post-list.service';
import { ReasonForRejectionComponent } from 'src/app/modules/admin/man-power-plan/job-posts-list/reason-for-rejection/reason-for-rejection.component';
import { ShareJobWithProviderResponseModalComponent } from 'src/app/modules/admin/man-power-plan/job-posts-list/share-job-with-provider-response-modal/share-job-with-provider-response-modal.component';
import { ShareWithJobProvidersModalComponent } from 'src/app/modules/admin/man-power-plan/job-posts-list/share-with-job-providers-modal/share-with-job-providers-modal.component';
import { OrgStructureUnitsService } from 'src/app/modules/admin/org-structure/org-structure-units/services/org-structure-units.service';
import { AgencyService } from 'src/app/modules/agency/services/agency.service';
import { ShareToAgencyModalComponent } from 'src/app/modules/agency/share-to-agency-modal/share-to-agency-modal.component';
import { formatDate } from '@angular/common';
import { TranslateService } from '@ngx-translate/core';
import { ExpiryDateModalComponent } from '@shared/components/expiry-date-modal/expiry-date-modal.component';
import { Datepicker } from '@shared/components/form-inputs/components/datepicker/datepicker';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { JobAction, JobPost } from '@shared/models/job-post-item.model';
import { LocalStorageService } from '@shared/services/local-storage/local-storage.service';
import { TalentAcquisitionService } from 'src/app/modules/admin/talent-acquisition/services/talent-acquisition.service';
import { ExportApplicationModalComponent } from '../../../admin/man-power-plan/job-posts-list/job-actions/generate-report-modal/export-application-modal.component';
@Component({
	selector: 'hyr-job-actions',
	templateUrl: './job-actions.component.html',
	styleUrls: ['./job-actions.component.scss'],
})
export class JobActionsComponent implements OnInit {
	@Input() actions: any[] = [];
	@Input() type = '';
	@Input() jobPost!: JobPost;
	@Input() received = false;
	@Input() status: any;
	@Input() websiteSettings!: WebsiteSettings;
	approvers: { admins: Admin[]; unit_id: string; _id: string }[] = [];
	expiryDateForm: FormGroup = new FormGroup({});
	expiryDate!: Datepicker;
	shareToAgencyModalReference: NgbModalRef | null = null;
	canAssignRecruiter: any;
	addRecruiterModalRef: NgbModalRef | null = null;
	@Output() jobPostActionClicked = new EventEmitter();

	constructor(
		private jobPostListService: JobPostListService,
		private modalService: NgbModal,
		private agencyService: AgencyService,
		private currentUserService: CurrentUserService,
		private toastService: ToastService,
		private translate: TranslateService,
		private orgStructureUnitsService: OrgStructureUnitsService,
		private router: Router,
		private localStorageService: LocalStorageService,
		private route: ActivatedRoute,
		private talentAcquisitionService: TalentAcquisitionService,
	) {}

	init(): void {
		this.getStatus();
		if (this.type === 'job_requisitions' && this.received) {
			this.actions = this.jobPostListService.getReceivedJobActions(this.jobPost as any);
			/* We need to check if the current jobPost is/were published to eleminate the 'approve action'.
          We just need Details action (button).
        */
			if (
				this.jobPost?.latest_status?.status?.name === JOB_STATUS.PUBLISHED_ACTIVE ||
				this.jobPost?.latest_status?.status?.name === JOB_STATUS.PUBLISHED_CANCELLED ||
				this.jobPost?.latest_status?.status?.name === JOB_STATUS.PUBLISHED_CLOSED ||
				this.jobPost?.latest_status?.status?.name === JOB_STATUS.PUBLISHED_EXPIRED
			) {
				this.actions = this.actions.filter(action => {
					return action.key === JOB_POST_ITEM_ACTIONS.RECEIVE_DETAILS;
				});
			}
		} else if (this.type === JOBS_TABS.BUDGETED_VACANCY_APPROVAL) {
			this.actions = this.jobPostListService.getBudgetVacancyApprovalActions(
				(this.jobPost as any) as JobPostGETModel,
			);
		} else {
			if (
				!this.status &&
				this.jobPost?.suggested_by?._id &&
				!this.jobPost?.created_by?.type &&
				this.websiteSettings?.hiring_manager_suggesting_job
			) {
				this.actions = this.jobPostListService.filterActionsBasedOnJobPostStatus(JOB_STATUS.SUGGESTED_JOB);
			} else {
				this.actions = this.jobPostListService.filterActionsBasedOnJobPostStatus(
					this.status?.name,
					this.jobPost,
					this.websiteSettings,
				);
			}
			this.canPublishJob();
		}

		this.canShareJob();
		if (this.websiteSettings?.multi_employer_enabled) {
			this.actions = this.actions.filter(action => {
				if (action.key === JOB_POST_ITEM_ACTIONS.PUBLISH_JOB) {
					return this.jobPost?.site_manager_approval?.status?.status?.name === JOB_STATUS.REQUESTED_APPROVED;
				}
				return action.key !== JOB_POST_ITEM_ACTIONS.SHARE_TO_AGENCY;
			});
		}
		this.canCopyJob();
		this.canAssignRecruiter = !!this.websiteSettings?.can_assign_recruiter;
	}

	ngOnInit(): void {
		this.init();
	}

	canShareJob(): void {
		const allShareOptionsOff = Object.values((this.websiteSettings as WebsiteSettings).social_media).every(
			shareOption => shareOption === false,
		);
		if (allShareOptionsOff) {
			this.actions = this.jobPostListService.canShareJob(this.actions);
		}
	}
	getStatus(): void {
		const status_history = this.jobPost.status_history;
		if (status_history?.length) {
			this.status = status_history[status_history.length - 1].status;
		}
	}
	setPathToLocalStorage(): void {
		const queryParams = this.route.snapshot.queryParams;
		this.localStorageService.setLocalStorageItem('path', location.pathname);
		this.localStorageService.setLocalStorageItem('queryParams', JSON.stringify(queryParams));
	}
	jobRequisitionsSentShowDetails(): void {
		this.setPathToLocalStorage();
		this.router.navigate([`admin/man-power-plan/details`, { jobPostId: this.jobPost._id }]);
	}

	jobRequisitionsReceivedShowDetails(): void {
		this.jobPostActionClicked.emit({ action: 'openModal', jobPost: this.jobPost });
	}

	shareToAgency(): void {
		this.shareToAgencyModalReference = this.modalService.open(ShareToAgencyModalComponent, { centered: true });
		this.shareToAgencyModalReference.componentInstance.jobPostId = this.jobPost._id;
		this.shareToAgencyModalReference.result
			.then((data: any) => {
				this.agencyService.shareJobToAgency(this.jobPost._id, data.agencies).subscribe(
					() => {
						this.toastService.show(this.translate.instant('agency.job_shared_successfully'), {
							classname: 'bg-success text-light',
						});
					},
					() => {},
					() => {
						this.jobPostActionClicked.emit({ action: 'update' });
					},
				);
			})
			.catch(() => {});
	}

	shareWithJobProvider(): void {
		const modalReference = this.modalService.open(ShareWithJobProvidersModalComponent, { size: 'lg' });
		modalReference.componentInstance.jobPostId = this.jobPost._id;
		modalReference.componentInstance.jobExternalShares = this.jobPost.external_shares;
		modalReference.result.then(
			responses => {
				this.openShareWithJobProviderResponseModal(responses);
			},
			() => {},
		);
	}

	generateReport(): void {
		this.jobPostListService.generateJobReport(this.jobPost._id).subscribe((data: { file_key: string }) => {
			downloadFile(apiPaths.files.getFile.replace('{file_key}', data.file_key), data.file_key);
		});
	}

	openCloseJobPostModal(): void {
		const modalReference = this.modalService.open(CloseJobPostModalComponent, { centered: true });
		modalReference.result.then(
			(data: { sendEmail: boolean; moveToUnsuccessfulStage: boolean }) => {
				// perform action on job
				this.performActionOnJob(JOB_POST_ITEM_ACTIONS.CLOSE_JOB, undefined, {
					send_email: data.sendEmail,
					move_to_unsuccessful_stage: data.moveToUnsuccessfulStage,
				});
			},
			() => {},
		);
	}
	// preform an action on job post like: approve, publish or cancel
	performActionOnJob(
		action: string,
		data?: string,
		params?: { send_email: boolean; move_to_unsuccessful_stage: boolean },
		isReloadListOnSuccess?: boolean,
		toastMessage?: string,
	): void {
		let body = {};
		if ([JOB_POST_ITEM_ACTIONS.REJECT_JOB, JOB_POST_ITEM_ACTIONS.REJECT_VACANCY].includes(action)) {
			body = { reason: data };
		} else if (action === JOB_POST_ITEM_ACTIONS.RE_OPEN_JOB) {
			body = { expiry_date: data };
		}
		this.jobPostListService.performAction(this.jobPost._id, action, body, params).subscribe(res => {
			this.jobPost = res;
			if (
				action === JOB_POST_ITEM_ACTIONS.PUBLISH_JOB ||
				action === JOB_POST_ITEM_ACTIONS.APPROVE_JOB ||
				action === JOB_POST_ITEM_ACTIONS.REJECT_JOB
			) {
				this.jobPostActionClicked.emit({ action: 'update', isReloadListOnSuccess });
			} else {
				this.jobPostActionClicked.emit({ action: 'update', isReloadListOnSuccess });
			}
			if (!isReloadListOnSuccess) {
				this.init();
			}
			this.toastService.show(this.translate.instant(toastMessage || 'man_power_plan.success'), {
				classname: 'bg-success text-light',
			});
		});
	}

	initApproverArr(): void {
		this.approvers = [];
		this.jobPost.basic_details?.approvers?.forEach((approver: any) => {
			this.approvers.push(approver);
		});
		this.jobPost.basic_details?.final_approvers?.forEach((approver: any) => {
			this.approvers.push(approver);
		});
	}
	openShareWithJobProviderResponseModal(responses: ShareJobRequestModel[]): void {
		const modalReference = this.modalService.open(ShareJobWithProviderResponseModalComponent, {
			centered: true,
			scrollable: true,
			windowClass: 'modal-dialog-scrollable',
		});
		modalReference.componentInstance.responses = responses;
		modalReference.result.then(
			() => {},
			() => {
				this.jobPostActionClicked.emit({ action: 'update' });
			},
		);
	}

	openExpiryDateModal(action: any): void {
		const today = new Date();
		const expiryDate = new Date(this.jobPost.extra_details?.expiry_date || '');
		if (today < expiryDate) {
			// if the job is not expired yet open it, else open expiry date modal
			this.openConfirmation(action);
			return;
		}
		this.modalService
			.open(ExpiryDateModalComponent, { ariaLabelledBy: 'modal-basic-title', centered: true })
			.result.then(
				(result: { data: { expiryDate: { year: number; month: number; day: number } } }) => {
					const value = result.data.expiryDate;
					const date = new Date(value.year, value.month - 1, value.day);
					const formattedDate = formatDate(date, 'yyyy-MM-dd', 'en-US');
					this.performActionOnJob(JOB_POST_ITEM_ACTIONS.RE_OPEN_JOB, formattedDate);
				},
				() => {},
			);
	}

	openReasonForRejectionModal({ action }: { action: string }): void {
		const form = new FormGroup({});
		const modal = this.modalService.open(ReasonForRejectionComponent, { centered: true });
		modal.componentInstance.form = form;
		modal.result
			.then(() => {
				const performedAction = this.actions.find(actionItem => actionItem.key === action);
				// save button clicked
				this.performActionOnJob(
					action,
					form.value.reason,
					undefined,
					performedAction?.isReloadListOnSuccess,
					performedAction?.toastMessage,
				);
			})
			.catch(() => {});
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
							},
						);
					},
					() => {
						this.toastService.show(
							this.translate.instant('man_power_plan.the_application_list_report_failed'),
							{
								classname: 'bg-danger text-light',
							},
						);
					},
				);
			})
			.catch(() => {});
		return;
	}
	openConfirmation(action: any): void {
		const modalReference = this.modalService.open(ModalComponent, {
			ariaLabelledBy: 'modal-basic-title',
			centered: true,
		});
		const title = action?.label ? action.label : this.translate.instant('man_power_plan.action');
		modalReference.componentInstance.header = title;
		modalReference.componentInstance.body = this.translate.instant(action.confirmationLabel);
		modalReference.componentInstance.confirmationType = 'submit';
		modalReference.result
			.then(() => {
				// perform action on job
				this.performActionOnJob(
					action.key,
					undefined,
					undefined,
					action.isReloadListOnSuccess,
					action.toastMessage,
				);
			})
			.catch(() => {});
	}

	performAction(action: any): void {
		// ::TODO: Convert to Object keys and values
		if (action.key === JOB_POST_ITEM_ACTIONS.DETAILS) {
			if (
				this.websiteSettings?.show_full_job_details &&
				this.currentUserService.hasFixedRole(FIXED_ROLES_KEYS.HIRING_MANAGER)
			) {
				this.openJobPostSubmit();
			} else {
				this.jobRequisitionsSentShowDetails();
			}
		} else if (action.key === JOB_POST_ITEM_ACTIONS.RECEIVE_DETAILS) {
			this.jobRequisitionsReceivedShowDetails();
		} else if (action.key === JOB_POST_ITEM_ACTIONS.SHARE_TO_AGENCY) {
			this.shareToAgency();
		} else if (action.key === JOB_POST_ITEM_ACTIONS.REQUEST_JOB) {
			this.jobPostActionClicked.emit({
				jobPost: this.jobPost,
				requestJob: true,
				action: 'editJob',
			});
		} else if ([JOB_POST_ITEM_ACTIONS.REJECT_VACANCY, JOB_POST_ITEM_ACTIONS.REJECT_JOB].includes(action.key)) {
			this.openReasonForRejectionModal({ action: action.key });
		} else if (action.key === JOB_POST_ITEM_ACTIONS.RE_OPEN_JOB) {
			this.openExpiryDateModal(action);
		} else if (action.key === JOB_POST_ITEM_ACTIONS.COPY_JOB_POST) {
			this.jobPostListService.copyJobPostAction(this.jobPost._id);
		} else if (action.key === JOB_POST_ITEM_ACTIONS.SHARE_WITH_JOB_PROVIDER) {
			this.shareWithJobProvider();
		} else if (action.key === JOB_POST_ITEM_ACTIONS.CLOSE_JOB) {
			this.openCloseJobPostModal();
		} else if (action.key === JOB_POST_ITEM_ACTIONS.DELETE_JOB) {
			this.jobPostActionClicked.emit({
				jobPost: this.jobPost,
				action: 'deleteJob',
			});
		} else if (action.key === JOB_POST_ITEM_ACTIONS.MODIFY_JOB) {
			this.jobPostActionClicked.emit({
				jobPost: this.jobPost,
				requestJob: false,
				action: 'editJob',
			});
		} else if (action.key === JOB_POST_ITEM_ACTIONS.APPROVE_JOB) {
			if (this.canAssignRecruiter) {
				this.initApproverArr();
				this.canOpenAssignRecruitersModal(action);
			} else {
				this.openConfirmation(action);
			}
		} else if (action.key === JOB_POST_ITEM_ACTIONS.EXPORT_APPLICATIONS) {
			this.exportApplications();
		} else if (action.key === JOB_POST_ITEM_ACTIONS.GENERATE_REPORT) {
			this.generateReport();
		} else if (action.key === JOB_POST_ITEM_ACTIONS.GENERATE_REPORT) {
			this.generateReport();
		} else if (action.key === JOB_POST_ITEM_ACTIONS.PUBLISH_JOB) {
			if (
				this.currentUserService.isSuperAdmin() ||
				this.currentUserService.isSiteEmployer() ||
				this.currentUserService.hasFixedRole(FIXED_ROLES_KEYS.RECRUITER) ||
				this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_PUBLISH)
			) {
				this.router.navigate([`/admin/man-power-plan/edit-vacancy/${this.jobPost._id}`], {
					queryParams: { publish: true },
				});
			} else {
				this.openConfirmation(action);
			}
		} else if (action.key === JOB_POST_ITEM_ACTIONS.CONVERT_JOB) {
			this.router.navigate([`/admin/man-power-plan/suggest-vacancy/${this.jobPost._id}`]);
		} else if ([JOB_POST_ITEM_ACTIONS.PIN, JOB_POST_ITEM_ACTIONS.UNPIN].some(key => key === action.key)) {
			this.openConfirmation(action);
		} else {
			this.openConfirmation(action);
		}
	}
	canOpenAssignRecruitersModal(action: { key: string }): void {
		if (this.approvers.length && this.approvers?.[0]?.unit_id) {
			this.orgStructureUnitsService.getUnit(this.approvers[0].unit_id).subscribe(data => {
				data?.can_assign_recruiter ? this.openAddRecruiterModal(action) : this.openConfirmation(action);
			});
		} else {
			this.openConfirmation(action);
		}
	}

	openAddRecruiterModal(action: { key: string }): void {
		this.addRecruiterModalRef = this.modalService.open(AddRecruiterModalComponent, { centered: true });
		this.addRecruiterModalRef.componentInstance.orgStructureId = this.jobPost.basic_details.org_structure._id;
		this.addRecruiterModalRef.componentInstance.jobPostId = this.jobPost._id;
		this.addRecruiterModalRef.componentInstance.jobPost = this.jobPost;
		this.addRecruiterModalRef.result.then(
			(data: number) => {
				if (data === 1) {
					this.performActionOnJob(action.key);
				}
			},
			() => {},
		);
	}

	canPublishJob(): void {
		if (this.type === JOBS_TABS.BUDGETED_VACANCIES) {
			const publishActionIndex = this.actions.findIndex(
				action => action.key === JOB_POST_ITEM_ACTIONS.PUBLISH_JOB,
			);
			if (publishActionIndex > -1) {
				this.actions.splice(publishActionIndex, 1);
			}
		}
	}

	canCopyJob(): void {
		if (
			this.type === JOBS_TABS.PUBLISHED_JOBS &&
			this.currentUserService.isHiringManager() &&
			!this.currentUserService.isSuperAdmin() &&
			!this.websiteSettings?.edit_job_on_request
		) {
			this.actions = this.actions.filter((action: JobAction) => {
				return action.key !== JOB_POST_ITEM_ACTIONS.COPY_JOB_POST;
			});
		}
	}

	openJobPostSubmit(): void {
		this.setPathToLocalStorage();
		this.router.navigate([`/admin/man-power-plan/edit-vacancy/${this.jobPost._id}`]);
	}
}
