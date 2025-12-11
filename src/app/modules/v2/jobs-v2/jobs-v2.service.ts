import { Injectable } from '@angular/core';
import { FileUpload } from '@shared/components/form-inputs/components/file-upload/file-upload';
import { PhoneInput } from '@shared/components/form-inputs/components/phone-input/phone-input';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { DOC_EXTENSIONS, INPUT_BUILDER_TYPES, PDF_EXTENSIONS } from '@shared/constants/inputs';
import { NAME_REGEX } from '@shared/constants/regex';
import { ADMIN_ROLES, FIXED_ROLES } from '@shared/constants/roles';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { UploadCvSubmitComponent } from '../../agency/shared-jobs-list/shared-job-item/upload-cv-submit/upload-cv-submit.component';
import { User } from '@shared/models/user.model';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { SHARED_ITEM_STATUS } from '@shared/constants/general';
import { SharedOffersModel } from '@shared/models/shared-offers.model';
import { JobCloseOptions, JobPostHiringManager } from '@shared/models/job-post-item.model';
import { Observable } from 'rxjs';
import { MODAL_TYPES, ModalComponent } from '@shared/components/modal/modal.component';
import { CloseJobPostModalComponent } from '@modules/admin/man-power-plan/job-posts-list/close-job-post-modal/close-job-post-modal.component';
import { TranslateService } from '@ngx-translate/core';
import { MIME_TYPES, TEXT_DIRECTIONS } from '@shared/constants/general';
import { SafeHtmlPipe } from '@shared/pipes/safe-html.pipe';

@Injectable({
	providedIn: 'root',
})
export class JobsV2Service {
	currentUserId = '';
	constructor(
		private currentUserService: CurrentUserService,
		public modalService: NgbModal,
		private translateService: TranslateService,
		private safeHtmlPipe: SafeHtmlPipe,
	) {
		this.currentUserId = this.currentUserService.getUserId();
	}

	nominationInputs(): { sectionInputs: InputBase[]; classes?: string }[] {
		return [
			{
				sectionInputs: [
					new TextBox({
						key: 'first_name',
						value: '',
						label: 'man_power_plan.first_name',
						validation: {
							required: true,
							min: 2,
							max: 50,
							pattern: NAME_REGEX,
						},
					}),
					new TextBox({
						key: 'last_name',
						value: '',
						label: 'man_power_plan.last_name',
						validation: {
							required: true,
							min: 2,
							max: 50,
							pattern: NAME_REGEX,
						},
					}),
					new TextBox({
						key: 'email',
						type: 'email',
						label: 'man_power_plan.email',
						validation: { required: true },
					}),
					new PhoneInput({
						key: 'phone_number',
						type: 'phone-input',
						label: 'man_power_plan.phone_number_v1',
						value: '',
						validation: { required: true },
					}),
				],
				classes: 'w-100 col-lg-6 d-flex flex-wrap  fit-height-content',
			},
			{
				sectionInputs: [
					new FileUpload({
						key: 'cv',
						label: 'man_power_plan.upload_cv',
						value: '',
						config: {
							hideTopLabel: true,
							accept: '.pdf,.doc,.docx',
							extensions: [...PDF_EXTENSIONS, ...DOC_EXTENSIONS],
							icon: 'ri-file-pdf-line',
							classes: 'text-primary fs-40',
							mainHint: 'man_power_plan.upload_cv',
							subHint: 'job_seeker.maximum_upload_3_mb',
							fileMaxSize: 3,
							disableDeleteButton: false,
							showPreviewContainer: true,
						},
					}),
				],
				classes: 'w-100 px-2 col-lg-6 d-flex flex-wrap',
			},
		];
	}

	canUpdateJobFromJobDetails({ canShowDetails }: { canShowDetails: boolean }): boolean {
		return (
			canShowDetails ||
			this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key) ||
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_UPDATE)
		);
	}

	hasJobOfferExportToExcelPermission(): boolean {
		return this.currentUserService.hasPermission(ADMIN_ROLES.JOB_OFFER_EXPORT_TO_EXCEL);
	}

	openUploadingCandidateCvModal({
		isLoading,
		jobseekerParsedData,
		websiteSettings,
	}: {
		isLoading: boolean;
		websiteSettings: WebsiteSettings;
		jobseekerParsedData?: User;
	}): NgbModalRef {
		const modalReference = this.modalService.open(UploadCvSubmitComponent, { size: 'xl' });
		modalReference.componentInstance.isLoading = isLoading;
		modalReference.componentInstance.isAgency = false;
		modalReference.componentInstance.jobseekerParsedData = jobseekerParsedData;
		modalReference.componentInstance.websiteSettings = websiteSettings;
		return modalReference;
	}

	getSharedOffersApprovalStatuses({
		sharedOffersItem,
		isSharedWithCandidate,
		isSuperAdmin,
		isSiteEmployer,
	}: {
		sharedOffersItem: SharedOffersModel;
		isSharedWithCandidate: boolean;
		isSuperAdmin: boolean;
		isSiteEmployer: boolean;
	}): {
		isStatusRejected: boolean;
		isStatusApproved: boolean;
		isStatusPending: boolean;
		isStatusExpired: boolean;
		isCandidateStatusRejected: boolean;
		isCandidateStatusAccepted: boolean;
		isCandidateStatusPending: boolean;
		isCandidateOfferStatusExpired: boolean;
		isCandidateStatusesNotFound: boolean;
		isCanAcceptRejectOffer: boolean;
		isAcceptedByApprovers: boolean;
		isOfferApproverStatusPending: boolean;
	} {
		const { approved_by_jobseeker, approved_by_approvers, current_approver, approvers } = sharedOffersItem || {};
		const jobseekerApprovalStatus = approved_by_jobseeker?.approved;
		const approversApprovalStatus = approved_by_approvers;

		const isRejectedByJobseeker = jobseekerApprovalStatus === SHARED_ITEM_STATUS.REJECTED;
		const isAcceptedByJobseeker = jobseekerApprovalStatus === SHARED_ITEM_STATUS.ACCEPTED;
		const isPendingByJobseeker = jobseekerApprovalStatus === SHARED_ITEM_STATUS.PENDING;
		const isExpiredByJobseeker = jobseekerApprovalStatus === SHARED_ITEM_STATUS.EXPIRED;
		const isRejectedByApprovers = approversApprovalStatus === SHARED_ITEM_STATUS.REJECTED;
		const isAcceptedByApprovers = approversApprovalStatus === SHARED_ITEM_STATUS.ACCEPTED;
		const isPendingByApprovers = approversApprovalStatus === SHARED_ITEM_STATUS.PENDING;
		const isExpiredByApprovers = approversApprovalStatus === SHARED_ITEM_STATUS.EXPIRED;

		let isStatusRejected = false;
		let isStatusApproved = false;
		let isStatusPending = false;
		let isStatusExpired = false;
		let isCandidateStatusRejected = false;
		let isCandidateStatusAccepted = false;
		let isCandidateStatusPending = false;
		let isOfferApproverStatusPending = false;
		let isCandidateOfferStatusExpired = false;
		let isCandidateStatusesNotFound = false;
		let isCanAcceptRejectOffer = false;

		if (!isSharedWithCandidate) {
			isCanAcceptRejectOffer = this.canAcceptRejectOffer({
				current_approver,
				isSuperAdmin,
				isSiteEmployer,
				approversApprovalStatus,
			});

			isStatusRejected = isRejectedByJobseeker || isRejectedByApprovers;
			isStatusApproved = isAcceptedByJobseeker && isAcceptedByApprovers;
			isStatusPending = isPendingByJobseeker || isPendingByApprovers;
			isStatusExpired = isExpiredByJobseeker || isExpiredByApprovers;
		} else {
			isCandidateStatusRejected = isRejectedByJobseeker;
			isCandidateStatusAccepted = isAcceptedByJobseeker;
			isCandidateStatusPending = isPendingByJobseeker;
			isOfferApproverStatusPending = isPendingByApprovers && !!approvers?.length;
			isCandidateOfferStatusExpired = isExpiredByJobseeker;
		}
		isCandidateStatusesNotFound =
			!isCandidateStatusAccepted &&
			!isCandidateStatusPending &&
			!isCandidateStatusRejected &&
			!isCandidateOfferStatusExpired;

		return {
			isStatusRejected,
			isStatusApproved,
			isStatusPending,
			isStatusExpired,
			isCandidateStatusRejected,
			isCandidateStatusAccepted,
			isCandidateStatusPending,
			isOfferApproverStatusPending,
			isCandidateOfferStatusExpired,
			isCandidateStatusesNotFound,
			isCanAcceptRejectOffer,
			isAcceptedByApprovers,
		};
	}

	canAcceptRejectOffer({
		current_approver,
		isSuperAdmin,
		isSiteEmployer,
		approversApprovalStatus,
	}: {
		current_approver: string[];
		isSuperAdmin: boolean;
		isSiteEmployer: boolean;
		approversApprovalStatus: number;
	}): boolean {
		return (
			(current_approver && current_approver?.some(approver => this.currentUserId === approver)) ||
			((isSuperAdmin || isSiteEmployer) &&
				approversApprovalStatus !== SHARED_ITEM_STATUS.ACCEPTED &&
				approversApprovalStatus !== SHARED_ITEM_STATUS.REJECTED)
		);
	}

	openCancelJobPostModal({
		hiringManagers,
	}: {
		hiringManagers: JobPostHiringManager[];
	}): Observable<{ notify_hiring_managers?: boolean }> {
		return new Observable(subscribe => {
			const modalReference = this.modalService.open(ModalComponent);
			modalReference.componentInstance.type = MODAL_TYPES.FORM;
			modalReference.componentInstance.confirmationType = 'submit';
			modalReference.componentInstance.header = this.translateService.instant('talent_acquisition.cancel');
			modalReference.componentInstance.body = this.translateService.instant(
				'man_power_plan.cancel_job_post_confirmation',
			);

			if (hiringManagers.length) {
				modalReference.componentInstance.inputs = [
					{
						key: 'notify_hiring_managers',
						label: 'man_power_plan.notify_hiring_managers',
						type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
						value: false,
						config: {
							hideTopLabel: true,
							isSwitch: true,
						},
					},
				];
			}
			modalReference.result
				.then(({ notify_hiring_managers }: { notify_hiring_managers?: boolean }) => {
					subscribe.next({ notify_hiring_managers: !!notify_hiring_managers });
					subscribe.complete();
				})
				.catch(() => subscribe.complete());
		});
	}

	openCloseJobPostModal({
		hiringManagers,
		confirmationMessage,
		isMoveCandidateAction = false,
		shareRejectionReasonEnabled,
	}: {
		hiringManagers: JobPostHiringManager[];
		confirmationMessage?: string;
		isMoveCandidateAction?: boolean;
		shareRejectionReasonEnabled?: boolean;
	}): Observable<JobCloseOptions> {
		return new Observable(subscribe => {
			const modalReference = this.modalService.open(CloseJobPostModalComponent);
			modalReference.componentInstance.hiringManagers = hiringManagers ?? [];
			modalReference.componentInstance.confirmationMessage = confirmationMessage ?? '';
			modalReference.componentInstance.isMoveCandidateAction = isMoveCandidateAction;
			modalReference.componentInstance.shareRejectionReasonEnabled = shareRejectionReasonEnabled;
			modalReference.result
				.then((formValue: JobCloseOptions) => {
					subscribe.next(formValue);
					subscribe.complete();
				})
				.catch(() => subscribe.complete());
		});
	}

	/**
	 * Formats the job detail HTML (description or requirements) by ensuring proper text direction.
	 *
	 * CKEditor types in English by default, so it often does not add a "dir" attribute to elements.
	 * When the system language changes to Arabic (or other RTL languages), we need to handle direction manually.
	 *
	 * CKEditor also does not set the "dir" attribute on <ul> and <ol> elements themselves.
	 * Instead, it adds "dir" only to their child <li> elements.
	 * This method extracts the direction from a <li> and applies it to its parent list element.
	 *
	 * For all other elements except <ul>, <ol>, and <li>, if they don't have a "dir" attribute,
	 * we set it to "ltr" by default to maintain proper text direction.
	 *
	 * @param jobDetailHtmlContent - The HTML content to format.
	 */
	getFormattedJobDetail({ jobDetailHtmlContent }: { jobDetailHtmlContent: string }): string {
		if (!jobDetailHtmlContent) {
			return '';
		}

		const { RTL, LTR } = TEXT_DIRECTIONS;
		const parser = new DOMParser();
		const document = parser.parseFromString(jobDetailHtmlContent, MIME_TYPES.html as DOMParserSupportedType);
		const elementsWithoutDir = document.querySelectorAll('*:not([dir]):not(ul):not(ol):not(li)');
		const listElements = document.querySelectorAll('ol, ul');

		elementsWithoutDir.forEach(el => {
			const isInsideRTL = el.closest('[dir="rtl"]');
			el.setAttribute('dir', isInsideRTL ? RTL : LTR);
		});

		listElements.forEach(list => {
			list.setAttribute('dir', list.firstElementChild?.hasAttribute('dir') ? RTL : LTR);
		});
		return this.safeHtmlPipe.transform(document?.body?.innerHTML ?? '');
	}
}
