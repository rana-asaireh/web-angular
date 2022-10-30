import { formatDate } from '@angular/common';
import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal, NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { apiPaths } from '@shared/api-paths';
import { JOB_POST_ITEM_ACTIONS, JOB_STATUS } from '@shared/constants/jobs';
import { FIXED_ROLES_KEYS, ADMIN_ROLES } from '@shared/constants/roles';
import { Admin, JobPostGETModel } from '@shared/models/job-post.model';
import { ShareJobRequestModel } from '@shared/models/job-posting-service.model';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { downloadFile } from '@shared/utilities/download-file';
import { Router } from '@angular/router';
import { CloseJobPostModalComponent } from 'src/app/modules/admin/man-power-plan/job-posts-list/close-job-post-modal/close-job-post-modal.component';
import { AddRecruiterModalComponent } from 'src/app/modules/admin/man-power-plan/job-posts-list/job-post-item/add-recruiter-modal/add-recruiter-modal.component';
import { JobPostListService } from 'src/app/modules/admin/man-power-plan/job-posts-list/job-post-list.service';
import { ReasonForRejectionComponent } from 'src/app/modules/admin/man-power-plan/job-posts-list/reason-for-rejection/reason-for-rejection.component';
import { ShareJobWithProviderResponseModalComponent } from 'src/app/modules/admin/man-power-plan/job-posts-list/share-job-with-provider-response-modal/share-job-with-provider-response-modal.component';
import { ShareWithJobProvidersModalComponent } from 'src/app/modules/admin/man-power-plan/job-posts-list/share-with-job-providers-modal/share-with-job-providers-modal.component';
import { OrgStructureUnitsService } from 'src/app/modules/admin/org-structure/org-structure-units/services/org-structure-units.service';
import { AgencyService } from 'src/app/modules/agency/services/agency.service';
import { ShareToAgencyModalComponent } from 'src/app/modules/agency/share-to-agency-modal/share-to-agency-modal.component';
import { Datepicker } from '../form-inputs/components/datepicker/datepicker';
import { ModalComponent } from '../modal/modal.component';
import { TranslateService } from '@ngx-translate/core';

@Component({
	selector: 'hyr-option-modal',
	templateUrl: './option-modal.component.html',
	styleUrls: ['./option-modal.component.scss'],
})
export class OptionModalComponent implements OnInit {
	modalSchema: ModalWrapper = {
		type: 'info',
	};
	@Input() actions: any[] = [];
	@Input() type = '';
	@Input() jobPost!: JobPostGETModel;
	@Input() received = '';
	@Input() status: any;
	@Input() websiteSettings!: WebsiteSettings;
	approvers: { admins: Admin[]; unit_id: string; _id: string }[] = [];
	expiryDateForm: FormGroup = new FormGroup({});
	expiryDate!: Datepicker;
	shareToAgencyModalReference: NgbModalRef | null = null;
	jobPostUpdated: any;
	inputsGenerator: any;
	editJobPostItem: any;
	canAssignRecruiter: any;
	addRecruiterModalRef: NgbModalRef | null = null;
	@ViewChild('expiryDateModal') expiryDateModal: any;

	constructor(
		private jobPostListService: JobPostListService,
		private modalService: NgbModal,
		private agencyService: AgencyService,
		private currentUserService: CurrentUserService,
		private toastService: ToastService,
		private translate: TranslateService,
		private orgStructureUnitsService: OrgStructureUnitsService,
		private router: Router,
		private activeModal: NgbActiveModal,
	) {}

	init(): void {
		this.getStatus();
		if (this.type === 'job_requisitions' && this.received) {
			this.actions = this.jobPostListService.getReceivedJobActions(this.jobPost as any);
			/* We need to check if the current jobPost is/were published to eleminate the 'approve action'.
          We just need Details action (button).
        */
			if (
				this.jobPost.latest_status.status.name === JOB_STATUS.PUBLISHED_ACTIVE ||
				this.jobPost.latest_status.status.name === JOB_STATUS.PUBLISHED_CANCELLED ||
				this.jobPost.latest_status.status.name === JOB_STATUS.PUBLISHED_EXPIRED
			) {
				this.actions = this.actions.filter(action => {
					return action.key === JOB_POST_ITEM_ACTIONS.RECEIVE_DETAILS;
				});
			}
		} else {
			this.actions = this.jobPostListService.filterActionsBasedOnJobPostStatus(this.status?.name);
		}
		this.canShareJob();
	}

	ngOnInit(): void {
		this.init();
	}

	canShareJob(): void {
		if (this.websiteSettings) {
			const allShareOptionsOff = Object.values(this.websiteSettings?.social_media).every(
				shareOption => shareOption === false,
			);
			if (allShareOptionsOff) {
				this.actions = this.jobPostListService.canShareJob(this.actions);
			}
		}
	}
	getStatus(): void {
		const status_history = this.jobPost.status_history;
		if (status_history?.length) {
			this.status = status_history[status_history.length - 1].status;
		}
	}
	jobRequisitionsSentShowDetails(): void {
		this.activeModal.close({ action: 'openModal', jobPost: this.jobPost });
	}

	jobRequisitionsReceivedShowDetails(): void {
		this.router.navigate([`jobs/details/${this.jobPost._id}`]);
	}

	shareToAgency(): void {
		this.shareToAgencyModalReference = this.modalService.open(ShareToAgencyModalComponent, { centered: true });
		this.shareToAgencyModalReference.componentInstance.jobPostId = this.jobPost._id;
		this.shareToAgencyModalReference.result
			.then((data: any) => {
				this.agencyService.shareJobToAgency(this.jobPost._id, data.agencies).subscribe(() => {
					this.toastService.show(this.translate.instant('agency.job_shared_successfully'), {
						classname: 'bg-success text-light',
					});
				});
			})
			.catch(() => {});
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

	generateReport(): void {
		this.jobPostListService.generateJobReport(this.jobPost._id).subscribe((data: { file_key: string }) => {
			downloadFile(
				apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(data.file_key)),
				data.file_key,
			);
		});
	}

	openCloseJobPostModal(): void {
		const modalReference = this.modalService.open(CloseJobPostModalComponent, { centered: true });
		modalReference.result.then(
			sendEmail => {
				// perform action on job
				this.actOnJob(JOB_POST_ITEM_ACTIONS.CLOSE_JOB, undefined, { send_email: sendEmail });
			},
			() => {},
		);
	}
	// preform an action on job post like: approve, publish or cancel
	actOnJob(action: string, data?: string, params?: { send_email: string }): void {
		let body = {};
		if (action === JOB_POST_ITEM_ACTIONS.REJECT_JOB) {
			body = { reason: data };
		} else if (action === JOB_POST_ITEM_ACTIONS.RE_OPEN_JOB) {
			body = { expiry_date: data };
		}
		this.jobPostListService.performAction(this.jobPost._id, action, body, params).subscribe(res => {
			this.jobPost = res;
			console.log(action);
			if (
				action === JOB_POST_ITEM_ACTIONS.PUBLISH_JOB ||
				action === JOB_POST_ITEM_ACTIONS.APPROVE_JOB ||
				action === JOB_POST_ITEM_ACTIONS.REJECT_JOB
			) {
				this.activeModal.close({ action: 'update' });
			} else {
				this.activeModal.close({ action: 'update' });
			}

			this.init();
			this.toastService.show(this.translate.instant('man_power_plan.success'), {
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
			() => {
				this.activeModal.close({ action: 'update' });
			},
			() => {
				this.activeModal.close({ action: 'update' });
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
		this.initExpiryDateForm();
		this.modalService
			.open(this.expiryDateModal, { ariaLabelledBy: 'modal-basic-title', centered: true })
			.result.then(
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

	openReasonForRejectionModal(): void {
		const form = new FormGroup({});
		const modal = this.modalService.open(ReasonForRejectionComponent, { centered: true });
		modal.componentInstance.form = form;
		modal.result
			.then(() => {
				// save button clicked
				this.actOnJob(JOB_POST_ITEM_ACTIONS.REJECT_JOB, form.value.reason);
			})
			.catch(() => {});
	}

	exportApplications(): void {
		const params = {
			job_post: this.jobPost._id,
		};
		this.jobPostListService.exportApplications(params).subscribe((data: { file_key: string }) => {
			const fileName = data.file_key.split('_').splice(-1).join('_');
			downloadFile(apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(data.file_key)), fileName);
		});
	}

	openConfirmation(action: any): void {
		const modalReference = this.modalService.open(ModalComponent, {
			ariaLabelledBy: 'modal-basic-title',
			centered: true,
		});
		modalReference.componentInstance.body = this.translate.instant(action.confirmationLabel);
		modalReference.result
			.then(() => {
				// perform action on job
				this.actOnJob(action.key);
			})
			.catch(() => {});
	}

	performAction(action: { key: string }): void {
		if (action.key === JOB_POST_ITEM_ACTIONS.DETAILS) {
			this.jobRequisitionsSentShowDetails();
		} else if (action.key === JOB_POST_ITEM_ACTIONS.RECEIVE_DETAILS) {
			this.jobRequisitionsReceivedShowDetails();
		} else if (action.key === JOB_POST_ITEM_ACTIONS.SHARE_TO_AGENCY) {
			this.shareToAgency();
		} else if (action.key === JOB_POST_ITEM_ACTIONS.REQUEST_JOB) {
			this.activeModal.close({
				jobPost: this.jobPost,
				requestJob: true,
				action: 'editJob',
			});
		} else if (action.key === JOB_POST_ITEM_ACTIONS.REJECT_JOB) {
			this.openReasonForRejectionModal();
		} else if (action.key === JOB_POST_ITEM_ACTIONS.RE_OPEN_JOB) {
			this.openExpiryDateModal(action);
		} else if (action.key === JOB_POST_ITEM_ACTIONS.COPY_JOB_POST) {
			this.jobPostListService.copyJobPostAction(this.jobPost._id);
		} else if (action.key === JOB_POST_ITEM_ACTIONS.SHARE_WITH_JOB_PROVIDER) {
			this.shareWithJobProvider();
		} else if (action.key === JOB_POST_ITEM_ACTIONS.CLOSE_JOB) {
			this.openCloseJobPostModal();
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
				this.websiteSettings.edit_job_on_publish &&
				(this.currentUserService.isSuperAdmin() ||
					this.currentUserService.hasFixedRole(FIXED_ROLES_KEYS.RECRUITER) ||
					this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_UPDATE))
			) {
				this.router.navigate([`/admin/man-power-plan/edit-vacancy/${this.jobPost._id}`], {
					queryParams: { publish: true },
				});
			} else {
				this.openConfirmation(action);
			}
		} else {
			this.openConfirmation(action);
		}
	}
	canOpenAssignRecruitersModal(action: { key: string }): void {
		if (this.approvers.length) {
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
					this.actOnJob(action.key);
				}
			},
			() => {},
		);
	}
}
