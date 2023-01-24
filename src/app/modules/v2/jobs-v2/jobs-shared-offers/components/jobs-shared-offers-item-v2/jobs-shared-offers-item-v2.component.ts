import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { apiPaths } from '@shared/api-paths';
import { AcceptOfferModalComponent } from '@shared/components/accept-offer-modal/accept-offer-modal.component';
import { ReasonInputModalComponent } from '@shared/components/reason-input-modal/reason-input-modal.component';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { JobOffers, SharedOffersModel } from '@shared/models/shared-offers.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { downloadFile } from '@shared/utilities/download-file';
import { ApplicationDetailService } from '../../../../../admin/talent-acquisition/application-page/application-detail.service';
import { Router } from '@angular/router';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { OfferLetterService } from 'src/app/modules/admin/offer-settings/offer-letter/service/offer-letter.service';
import { OfferLetter } from '@shared/models/offer-letter';
import { SHARED_ITEM_STATUS } from '@shared/constants/general';
import { ApproversModalV2Component } from '../approvers-modal/approvers-modal-v2.component';

@Component({
	selector: 'hyr-jobs-shared-offers-item-v2',
	templateUrl: './jobs-shared-offers-item-v2.component.html',
	styleUrls: ['./jobs-shared-offers-item-v2.component.scss'],
})
export class JobsSharedOffersItemV2Component implements OnInit {
	@Input() sharedOffers!: JobOffers;
	@Input() websiteSettings?: WebsiteSettings;
	@Output() offerUpdated: EventEmitter<any> = new EventEmitter();
	modalConfigInput = {
		labels: {
			modalTitle: '',
			textAreaLabel: '',
			confirmButtonLabel: '',
			cancelButtonLabel: 'talent_acquisition.cancel',
		},
		validation: {
			required: true,
			min: 10,
			max: 255,
		},
	};
	currentUserId = '';
	isSuperAdmin = false;
	canViewEvaluationForms = false;
	canViewApplicationDocuments = false;
	recruiters!: string[];
	hiringMangers!: string[];
	applicantAvatar = '';
	SHARED_ITEM_STATUS = SHARED_ITEM_STATUS;

	constructor(
		private modalService: NgbModal,
		private applicationDetailService: ApplicationDetailService,
		private toastService: ToastService,
		private translateService: TranslateService,
		private currentUserService: CurrentUserService,
		private router: Router,
		private offerLetterService: OfferLetterService,
	) {}

	ngOnInit(): void {
		this.loadPermissions();
	}

	getRejectedApprover(sharedOffersItem: SharedOffersModel) {
		return sharedOffersItem.approvers.find((approver: any) => approver.approved === SHARED_ITEM_STATUS.REJECTED);
	}

	getApprovedApprover(sharedOffersItem: SharedOffersModel) {
		return sharedOffersItem.approvers.find((approver: any) => approver.approved === SHARED_ITEM_STATUS.ACCEPTED);
	}

	getPendingApprover(sharedOffersItem: SharedOffersModel) {
		return sharedOffersItem.approvers.find((approver: any) => approver.approved === SHARED_ITEM_STATUS.PENDING);
	}

	initApproverArr(sharedOffersItem: SharedOffersModel) {
		const setps: { status: string }[] = [];
		sharedOffersItem.approvers?.forEach((approver: any) => {
			setps.push({ status: this.getStatus(approver) });
		});
		return setps;
	}

	getStatus(approver: any): string {
		if (approver.approved === this.SHARED_ITEM_STATUS.ACCEPTED) {
			return 'approved';
		} else if (approver.approved === this.SHARED_ITEM_STATUS.REJECTED) {
			return 'rejected';
		}
		return '';
	}

	isStatusRejected(sharedOffersItem: SharedOffersModel): boolean {
		return (
			sharedOffersItem.approved_by_jobseeker?.approved === SHARED_ITEM_STATUS.REJECTED ||
			sharedOffersItem.approved_by_approvers === SHARED_ITEM_STATUS.REJECTED
		);
	}

	isStatusApproved(sharedOffersItem: SharedOffersModel): boolean {
		return (
			sharedOffersItem.approved_by_jobseeker?.approved === SHARED_ITEM_STATUS.ACCEPTED &&
			sharedOffersItem.approved_by_approvers === SHARED_ITEM_STATUS.ACCEPTED
		);
	}

	isStatusPending(sharedOffersItem: SharedOffersModel): boolean {
		return (
			(sharedOffersItem.approved_by_jobseeker?.approved === SHARED_ITEM_STATUS.PENDING ||
				sharedOffersItem.approved_by_approvers === SHARED_ITEM_STATUS.PENDING) &&
			!this.isCanAcceptRejectOffer(sharedOffersItem)
		);
	}

	isCanAcceptRejectOffer(sharedOffersItem: SharedOffersModel): boolean {
		return (
			(sharedOffersItem?.current_approver && sharedOffersItem.current_approver?.includes(this.currentUserId)) ||
			(this.isSuperAdmin &&
				sharedOffersItem.approved_by_approvers !== SHARED_ITEM_STATUS.ACCEPTED &&
				sharedOffersItem.approved_by_approvers !== SHARED_ITEM_STATUS.REJECTED)
		);
	}

	loadPermissions(): void {
		this.currentUserId = this.currentUserService.getUserData().user?._id;
		this.isSuperAdmin = this.currentUserService.isSuperAdmin();
		this.canViewEvaluationForms = this.currentUserService.hasPermission(
			ADMIN_ROLES.JOB_OFFER_VIEW_EVALUATION_FORMS,
		);
		this.canViewApplicationDocuments = this.currentUserService.hasPermission(
			ADMIN_ROLES.JOB_OFFER_VIEW_UPLOADED_DOCUMENTS,
		);
	}

	previewOffer(fileName: string): void {
		downloadFile(apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(fileName)), fileName);
	}

	acceptOffer(
		offerId: string,
		approveData: { pad_signature?: string; signature_image: string; reason?: string },
	): void {
		if (!this.websiteSettings?.acceptance_reason_required && !approveData.reason) {
			// if the reason is not required & empty, we should not send the reason to the server so the server does not apply validation to it
			delete approveData.reason;
		}
		this.applicationDetailService.offerActionForApprovers({ status: 1, offerId, ...approveData }).subscribe(() => {
			this.offerUpdated.emit();
			this.toastService.show(this.translateService.instant('talent_acquisition.offer_approved_successfully'), {
				classname: 'bg-success text-light',
			});
		});
	}

	openRejectModal(offerId: string): void {
		this.modalConfigInput.labels.textAreaLabel = 'talent_acquisition.reject_reason';
		this.modalConfigInput.labels.confirmButtonLabel = 'talent_acquisition.reject';
		this.modalConfigInput.validation.required = true;
		const modalReference = this.modalService.open(ReasonInputModalComponent);
		modalReference.componentInstance.config = this.modalConfigInput;
		modalReference.componentInstance.enableNotifyCandidate = false;
		modalReference.result.then(
			(result: { comment: string }) => {
				if (result) {
					this.rejectOffer(offerId, result.comment);
				}
			},
			() => {},
		);
	}

	openAcceptOfferModal(offerId: string): void {
		this.applicationDetailService
			.requiredApproveOfferFields({ offerId, query: 'signature=true' })
			.subscribe(data => {
				const modal = this.modalService.open(AcceptOfferModalComponent, { centered: true });
				modal.componentInstance.isSignatureRequired = data.signature;
				modal.componentInstance.isApproveReasonRequired = this.websiteSettings?.acceptance_reason_required;
				modal.result.then(
					result => {
						if (result) {
							this.acceptOffer(offerId, result);
						}
					},
					() => {},
				);
			});
	}

	rejectOffer(offerId: string, reason: string): void {
		this.applicationDetailService
			.offerActionForApprovers({
				status: 0,
				reason,
				offerId,
			})
			.subscribe(() => {
				this.offerUpdated.emit();
				this.toastService.show(
					this.translateService.instant('talent_acquisition.offer_rejected_successfully'),
					{
						classname: 'bg-success text-light',
					},
				);
			});
	}

	findMoveToOfferStageTime(sharedOffer: SharedOffersModel): Date | undefined {
		const offerStage = sharedOffer.job_application.stages?.find(stage => {
			return stage.stage === sharedOffer.stage;
		});
		return offerStage?.at;
	}

	viewJobDetails(jobId: string): void {
		this.router.navigateByUrl(`/jobs/details/${jobId}`);
	}

	viewProfile(userId: string): void {
		this.router.navigateByUrl(`/admin/talent-acquisition/candidate-search/profile/${userId}`);
	}

	openApproversModal(approvers: any): void {
		const modalReference = this.modalService.open(ApproversModalV2Component);
		modalReference.componentInstance.approvers = approvers;
	}

	openOfferLetterModal(offerLetterID: string): void {
		this.offerLetterService.getItem(offerLetterID).subscribe(
			(offerLetterItemDetails: OfferLetter) => {
				const modalReference = this.modalService.open(ModalComponent, { size: 'lg' });
				modalReference.componentInstance.header = this.translateService.instant(
					'talent_acquisition.offer_preview',
				);
				modalReference.componentInstance.body = offerLetterItemDetails.content;
			},
			() => {},
		);
	}

	openReasonMessageModal(sharedOffersItem: SharedOffersModel): void {
		const { reason } = sharedOffersItem.approvers.find(
			(approver: any) => approver.approved === SHARED_ITEM_STATUS.REJECTED,
		);
		const i = reason.search('reason') + 7;
		const message = reason.slice(i);
		const modalReference = this.modalService.open(ModalComponent, { size: 'md' });
		modalReference.componentInstance.modalSchema = {
			title: this.translateService.instant('talent_acquisition.reason'),
			isSubmitButtonShown: false,
		};
		modalReference.componentInstance.body = message;
	}
}
