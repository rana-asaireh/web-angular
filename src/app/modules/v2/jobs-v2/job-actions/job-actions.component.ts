import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { JOBS_TABS, JOB_POST_ITEM_ACTIONS, JOB_STATUS } from '@shared/constants/jobs';
import { FIXED_ROLES_KEYS, ADMIN_ROLES } from '@shared/constants/roles';
import { Admin, JobPostGETModel } from '@shared/models/job-post.model';
import { ShareJobRequestModel } from '@shared/models/job-posting-service.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ToastService } from '@shared/services/toast/toast.service';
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
import { ModalComponent } from '@shared/components/modal/modal.component';
import { JobAction, JobPost, JobRejectionOptions } from '@shared/models/job-post-item.model';
import { TalentAcquisitionService } from 'src/app/modules/admin/talent-acquisition/services/talent-acquisition.service';
import { ExportApplicationModalComponent } from '../../../admin/man-power-plan/job-posts-list/job-actions/generate-report-modal/export-application-modal.component';
import { Router } from '@angular/router';
import { JobsV2Service } from '@v2/jobs-v2/jobs-v2.service';
import { CancelJobPostModalComponent } from '@v2/jobs-v2/job-actions/cancel-job-post-modal/cancel-job-post-modal.component';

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
	@Input() showOn = 'lg';
	approvers: { admins: Admin[]; unit_id: string; _id: string }[] = [];
	shareToAgencyModalReference: NgbModalRef | null = null;
	canAssignRecruiter: any;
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
		private talentAcquisitionService: TalentAcquisitionService,
		private jobsV2Service: JobsV2Service,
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
		this.canGenerateAcceptedApplicantsReport();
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
		modalReference.componentInstance.jobPost = this.jobPost;
		modalReference.componentInstance.jobExternalShares = this.jobPost.external_shares;
		modalReference.result.then(
			responses => {
				responses
					? this.openShareWithJobProviderResponseModal(responses)
					: this.jobPostActionClicked.emit({ action: 'update' });
			},
			() => {},
		);
	}

	generateAcceptedApplicantsReport(): void {
		this.jobPostListService.generateAcceptedApplicantsReport({ id: this.jobPost._id }).subscribe({
			next: () => {
				this.toastService.showToastMessage({
					message: this.translate.instant(
						'man_power_plan.the_accepted_applicants_report_will_be_sent_to_your_email',
					),
				});
			},
		});
	}

	generateReport(): void {
		this.jobPostListService.generateJobReport(this.jobPost._id).subscribe({
			next: () => {
				this.toastService.showToastMessage({
					message: this.translate.instant(
						'man_power_plan.the_applicant_status_report_will_be_sent_to_your_email',
					),
				});
			},
		});
	}

	openCloseJobPostModal(): void {
		this.jobsV2Service
			.openCloseJobPostModal({
				hiringManagers: this.jobPost?.basic_details?.hiring_managers,
				shareRejectionReasonEnabled: this.websiteSettings.share_rejection_reason_enabled,
			})
			.subscribe(formValue => {
				const {
					send_email,
					notify_hiring_managers,
					move_to_unsuccessful_stage,
					reason,
					caused_by,
					rejection_reason,
					share_rejection_reason,
				} = formValue;
				const params = {
					send_email,
					notify_hiring_managers,
					...(this.websiteSettings.share_rejection_reason_enabled && { move_to_unsuccessful_stage }),
					share_rejection_reason,
				};
				const bodyOptions = {
					reason,
					caused_by,
					rejection_reason,
				};

				this.performActionOnJob({
					action: JOB_POST_ITEM_ACTIONS.CLOSE_JOB,
					params,
					toastMessage: 'man_power_plan.job_closed_successfully',
					bodyOptions,
				});
			});
	}

	openCancelJobPostModal(): void {
		const modalReference = this.modalService.open(CancelJobPostModalComponent);
		modalReference.componentInstance.header = this.translate.instant('talent_acquisition.cancel');
		modalReference.componentInstance.hasHiringManagers = this.jobPost?.basic_details?.hiring_managers;
		modalReference.componentInstance.isJobPublished = this.type === JOBS_TABS.PUBLISHED_JOBS;
		modalReference.componentInstance.formSubmitted.subscribe(
			({
				notify_hiring_managers,
				cancellation_reason,
				reason,
			}: {
				notify_hiring_managers?: boolean;
				cancellation_reason?: string;
				reason?: string;
			}) => {
				modalReference.componentInstance.isLoading = true;
				const bodyOptions = {
					reason,
					cancellation_reason,
				};

				this.performActionOnJob({
					action: JOB_POST_ITEM_ACTIONS.CANCEL_JOB,
					params: {
						notify_hiring_managers: !!notify_hiring_managers,
					},
					bodyOptions,
					toastMessage: 'man_power_plan.job_cancelled_successfully',
					modalReference,
				});
			},
			() => {
				modalReference.componentInstance.isLoading = false;
			},
		);
	}
	// preform an action on job post like: approve, publish or cancel
	performActionOnJob({
		action,
		data,
		params,
		isReloadListOnSuccess = true,
		toastMessage,
		bodyOptions,
		modalReference,
	}: {
		action: string;
		data?: string;
		params?: { send_email?: boolean; move_to_unsuccessful_stage?: boolean; notify_hiring_managers?: boolean };
		isReloadListOnSuccess?: boolean;
		toastMessage?: string;
		bodyOptions?: JobRejectionOptions;
		modalReference?: NgbModalRef;
	}): void {
		let body = {};
		if ([JOB_POST_ITEM_ACTIONS.REJECT_JOB, JOB_POST_ITEM_ACTIONS.REJECT_VACANCY].includes(action)) {
			body = { reason: data };
		} else if (action === JOB_POST_ITEM_ACTIONS.RE_OPEN_JOB) {
			body = { expiry_date: data };
		}
		if (bodyOptions) {
			body = { ...body, ...bodyOptions };
		}
		this.jobPostListService.performAction(this.jobPost._id, action, body, params).subscribe(
			res => {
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
				this.modalService.dismissAll();
				this.toastService.show(this.translate.instant(toastMessage || 'man_power_plan.success'), {
					classname: 'bg-success text-light',
				});
			},
			() => {
				if (modalReference) {
					modalReference.componentInstance.isLoading = false;
				}
			},
		);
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
					const data = formatDate(date, 'yyyy-MM-dd', 'en-US');
					this.performActionOnJob({ action: JOB_POST_ITEM_ACTIONS.RE_OPEN_JOB, data });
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
				this.performActionOnJob({
					action,
					data: form.value.reason,
					toastMessage: performedAction?.toastMessage,
					isReloadListOnSuccess: performedAction?.isReloadListOnSuccess,
				});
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
				this.performActionOnJob({
					action: action.key,
					isReloadListOnSuccess: action.isReloadListOnSuccess,
					toastMessage: action.toastMessage,
				});
			})
			.catch(() => {});
	}

	performAction(action: any): void {
		// ::TODO: Convert to Object keys and values
		if (action.key === JOB_POST_ITEM_ACTIONS.DETAILS) {
			this.jobPostListService.showJobDetailsButtonClicked({
				canShowFullJobDetails: this.websiteSettings?.show_full_job_details,
				jobPostId: this.jobPost._id,
			});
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
		} else if (action.key === JOB_POST_ITEM_ACTIONS.CANCEL_JOB) {
			this.openCancelJobPostModal();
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
		} else if (action.key === JOB_POST_ITEM_ACTIONS.GENERATE_ACCEPTED_APPLICANTS_REPORT) {
			this.generateAcceptedApplicantsReport();
		} else if (action.key === JOB_POST_ITEM_ACTIONS.GENERATE_REPORT) {
			this.generateReport();
		} else if (action.key === JOB_POST_ITEM_ACTIONS.PUBLISH_JOB) {
			if (
				this.currentUserService.isSuperAdmin() ||
				this.currentUserService.isSiteEmployer() ||
				this.currentUserService.hasFixedRole(FIXED_ROLES_KEYS.RECRUITER) ||
				this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_UPDATE)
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
			this.orgStructureUnitsService.checkIfCanAssignRecruiter({ jobPostId: this.jobPost._id }).subscribe(data => {
				data?.can_assign_recruiter ? this.openAddRecruiterModal(action) : this.openConfirmation(action);
			});
		} else {
			this.openConfirmation(action);
		}
	}

	openAddRecruiterModal(action: { key: string }): void {
		this.jobPostListService
			.openJobRequestionAssignRecruiterApprovalModal({
				orgStructureId: this.jobPost?.basic_details?.org_structure?._id,
				jobPostId: this.jobPost._id,
			})
			.subscribe(({ isSubmitted }) => {
				if (isSubmitted) {
					this.performActionOnJob({ action: action.key });
				}
			});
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

	canGenerateAcceptedApplicantsReport(): void {
		if (this.type !== JOBS_TABS.PUBLISHED_JOBS) {
			this.actions = this.actions.filter(action => {
				return action.key !== JOB_POST_ITEM_ACTIONS.GENERATE_ACCEPTED_APPLICANTS_REPORT;
			});
		}
	}
}
