import { Injectable } from '@angular/core';
import { FileUpload } from '@shared/components/form-inputs/components/file-upload/file-upload';
import { PhoneInput } from '@shared/components/form-inputs/components/phone-input/phone-input';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { DOC_EXTENSIONS, PDF_EXTENSIONS } from '@shared/constants/inputs';
import { NAME_REGEX } from '@shared/constants/regex';
import { ADMIN_ROLES, FIXED_ROLES } from '@shared/constants/roles';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { UploadCvSubmitComponent } from '../../agency/shared-jobs-list/shared-job-item/upload-cv-submit/upload-cv-submit.component';
import { User } from '@shared/models/user.model';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { SHARED_ITEM_STATUS } from '@shared/constants/general';
import { SharedOffersModel } from '@shared/models/shared-offers.model';

@Injectable({
	providedIn: 'root',
})
export class JobsV2Service {
	constructor(private currentUserService: CurrentUserService, public modalService: NgbModal) {}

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

	getSharedOffersApprovalStatuses({ sharedOffersItem }: { sharedOffersItem: SharedOffersModel }) {
		const { approved_by_jobseeker, approved_by_approvers, current_approver } = sharedOffersItem || {};
		const jobseekerApprovalStatus = approved_by_jobseeker?.approved;
		const approversApprovalStatus = approved_by_approvers;

		return {
			isRejectedByJobseeker: jobseekerApprovalStatus === SHARED_ITEM_STATUS.REJECTED,
			isAcceptedByJobseeker: jobseekerApprovalStatus === SHARED_ITEM_STATUS.ACCEPTED,
			isPendingByJobseeker: jobseekerApprovalStatus === SHARED_ITEM_STATUS.PENDING,
			isExpiredByJobseeker: jobseekerApprovalStatus === SHARED_ITEM_STATUS.EXPIRED,
			isRejectedByApprovers: approversApprovalStatus === SHARED_ITEM_STATUS.REJECTED,
			isAcceptedByApprovers: approversApprovalStatus === SHARED_ITEM_STATUS.ACCEPTED,
			isPendingByApprovers: approversApprovalStatus === SHARED_ITEM_STATUS.PENDING,
			isExpiredByApprovers: approversApprovalStatus === SHARED_ITEM_STATUS.EXPIRED,
			approversApprovalStatus,
			jobseekerApprovalStatus,
			currentApprover: current_approver,
		};
	}
}
