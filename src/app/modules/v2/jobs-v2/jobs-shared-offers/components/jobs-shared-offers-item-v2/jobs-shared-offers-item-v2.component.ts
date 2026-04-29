import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { AcceptOfferModalComponent } from '@shared/components/accept-offer-modal/accept-offer-modal.component';
import { ReasonInputModalComponent } from '@shared/components/reason-input-modal/reason-input-modal.component';
import { Approver, SharedOffersModel } from '@shared/models/shared-offers.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { ApplicationDetailService } from '@modules/admin/talent-acquisition/application-page/application-detail.service';
import { Router } from '@angular/router';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { APPROVAL_STATUS, SHARED_ITEM_STATUS } from '@shared/constants/general';
import { ApproversModalV2Component } from '../approvers-modal-v2/approvers-modal-v2.component';
import { capitalizeSentences } from '@shared/utilities/string';
import { OfferLetterService } from 'src/app/modules/admin/offer-settings/offer-letter/service/offer-letter.service';
import { OfferLetterContent } from '@shared/models/offer-letter';
import { JobsV2Service } from '@v2/jobs-v2/jobs-v2.service';
import { OfferService } from '@shared/services/offer/offer.service';
import { FilesService } from '@shared/services/files.service';
import { TalentAcquisitionService } from '@modules/admin/talent-acquisition/services/talent-acquisition.service';
import { ADMIN_ROLES } from '@shared/constants/roles';

@Component({
	selector: 'hyr-jobs-shared-offers-item-v2',
	templateUrl: './jobs-shared-offers-item-v2.component.html',
	styleUrls: ['./jobs-shared-offers-item-v2.component.scss'],
})
export class JobsSharedOffersItemV2Component implements OnInit {
	@Input() sharedOffersItem!: SharedOffersModel;
	@Input() canViewEvaluationForms = false;
	@Input() canViewApplicationDocuments = false;
	@Input() websiteSettings?: WebsiteSettings;
	@Input() isSharedWithCandidate = false;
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
	SHARED_ITEM_STATUS = SHARED_ITEM_STATUS;
	isSuperAdmin = false;
	isCanAcceptRejectOffer = false;
	isStatusRejected = false;
	isStatusApproved = false;
	isStatusPending = false;
	isStatusAccepted = false;
	isStatusExpired = false;
	steps: { status: string }[] = [];
	reasonMessage = '';
	rejectedApprover: Approver | undefined;
	approvedApprover: Approver | undefined;
	pendingApprover: Approver | undefined;
	isCandidateStatusRejected = false;
	isCandidateStatusAccepted = false;
	isCandidateStatusPending = false;
	isOfferApproverStatusPending = false;
	isCandidateOfferStatusExpired = false;
	isLoading = false;
	isRequiredApproveOfferFieldsLoading = false;
	isSiteEmployer = false;
	moveToOfferStageTime: Date | undefined;
	APPROVAL_STATUS = APPROVAL_STATUS;
	isCandidateStatusesNotFound = false;
	canShowShareOfferWithCandidate = false;
	canReShareOfferWithCandidate = false;
	showRejectionMessage = false;

	constructor(
		private modalService: NgbModal,
		private applicationDetailService: ApplicationDetailService,
		private toastService: ToastService,
		private translateService: TranslateService,
		private currentUserService: CurrentUserService,
		private router: Router,
		private offerLetterService: OfferLetterService,
		private jobsV2Service: JobsV2Service,
		private offerService: OfferService,
		private translationService: TranslateService,
		private filesService: FilesService,
		private talentAcquisitionService: TalentAcquisitionService,
	) {}

	ngOnInit(): void {
		this.loadPermissions();
		this.generateApproverSteps();
		this.generateApprovers();
		this.getSharedOffersApprovalStatuses();
		this.generatereasonMessage();
		this.findMoveToOfferStageTime();
		this.checkIfCanShowShareWithCandidate({ sharedOffersItem: this.sharedOffersItem });
		this.shouldShowRejectionMessage();
	}

	getCurrentStageName(sharedOffer: SharedOffersModel): string {
		return this.applicationDetailService.getCurrentStageName(
			sharedOffer?.job_post?.stages_clone,
			sharedOffer.stage._id,
		);
	}

	loadPermissions(): void {
		this.isSuperAdmin = this.currentUserService.isSuperAdmin();
		this.isSiteEmployer = this.currentUserService.isSiteEmployer();
	}

	generateApprovers(): void {
		this.sharedOffersItem?.approvers?.forEach((approver: Approver) => {
			if (approver?.approved === SHARED_ITEM_STATUS.PENDING) {
				this.pendingApprover = approver;
			}
			if (approver?.approved === SHARED_ITEM_STATUS.ACCEPTED) {
				this.approvedApprover = approver;
			}
			if (approver?.approved === SHARED_ITEM_STATUS.REJECTED) {
				this.rejectedApprover = approver;
			}
		});
	}

	openShareOfferWithCandidateModal({
		isReshareOfferWithCandidate = false,
	}: {
		isReshareOfferWithCandidate?: boolean;
	}): void {
		const { approvers, approvers_first, approvers_updated, _id: selectedOfferId } = this.sharedOffersItem;
		const modal = this.offerService.openShareWithCandidateModal({
			isApproversFirst: false,
			isApproversFirstFromActiveOffer: approvers_first,
			offerStageName: capitalizeSentences(this.getCurrentStageName(this.sharedOffersItem)),
			approversList: approvers,
			approvers_updated,
			isReshareOfferWithCandidate,
		});
		modal.componentInstance.formSubmitted.subscribe(
			({ isApproversFirst, expiry_date }: { isApproversFirst: boolean; expiry_date: string }) => {
				modal.componentInstance.isSubmitting = true;
				this.shareOfferWithCandidate({
					selectedOfferId,
					isApproversFirst,
					expiry_date,
					modal,
				});
			},
		);
	}

	checkIfCanShowShareWithCandidate({ sharedOffersItem }: { sharedOffersItem: SharedOffersModel }): void {
		const currentStageClone = this.getCurrentStageClone({ sharedOffersItem });
		const hasPermissionToShareOffer =
			this.currentUserService.isSuperAdmin() ||
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_OFFER_SHARE_WITH_CANDIDATE_FROM_SHARED_OFFERS_SCREEN);
		this.canShowShareOfferWithCandidate =
			hasPermissionToShareOffer &&
			this.offerService.checkIfCanShareOfferToCandidate({
				currentStageClone,
				activeOffer: sharedOffersItem,
			});
		this.canReShareOfferWithCandidate =
			hasPermissionToShareOffer &&
			this.offerService.checkIfCanReShareOfferToCandidate({
				activeOffer: sharedOffersItem,
			});
	}

	shouldShowRejectionMessage(): void {
		this.showRejectionMessage =
			((!this.isSharedWithCandidate && this.isStatusRejected) ||
				(this.isSharedWithCandidate && this.isCandidateStatusRejected)) &&
			!this.isStatusAccepted;
	}

	getCurrentStageClone({ sharedOffersItem }: { sharedOffersItem: SharedOffersModel }) {
		return sharedOffersItem.job_post.stages_clone.find(({ _id }) => _id === sharedOffersItem.stage._id);
	}

	generateApproverSteps(): void {
		this.sharedOffersItem?.approvers?.forEach((approver: Approver) => {
			this.steps.push({ status: this.getStatus(approver) });
		});
	}

	generatereasonMessage(): void {
		if (this.rejectedApprover && !this.isSharedWithCandidate) {
			this.reasonMessage = this.rejectedApprover.reason;
		}

		if (this.isCandidateStatusRejected && this.isSharedWithCandidate) {
			this.reasonMessage = this.sharedOffersItem?.approved_by_jobseeker?.reason;
		}
	}

	getStatus(approver: Approver): string {
		if (approver?.approved === this.SHARED_ITEM_STATUS.ACCEPTED) {
			return 'approved';
		} else if (approver?.approved === this.SHARED_ITEM_STATUS.REJECTED) {
			return 'rejected';
		}
		return '';
	}

	previewOffer(fileName: string): void {
		this.filesService.openFile({ fileKey: fileName });
	}

	acceptOffer(
		offerId: string,
		approveData: { pad_signature?: string; signature_image: string; reason?: string },
		stageName: string,
	): void {
		if (!this.websiteSettings?.acceptance_reason_required && !approveData.reason) {
			// if the reason is not required & empty, we should not send the reason to the server so the server does not apply validation to it
			delete approveData.reason;
		}
		this.applicationDetailService.offerActionForApprovers({ status: 1, offerId, ...approveData }).subscribe(
			() => {
				this.offerUpdated.emit();
				this.toastService.show(
					this.translateService.instant('talent_acquisition.stage_name_approved_successfully', {
						stageName: capitalizeSentences(stageName),
					}),
					{
						classname: 'bg-success text-light',
					},
				);
			},
			_ => {
				this.isLoading = false;
			},
		);
	}

	openRejectModal(sharedOffer: SharedOffersModel): void {
		this.modalConfigInput.labels.textAreaLabel = 'talent_acquisition.reject_reason';
		this.modalConfigInput.labels.confirmButtonLabel = 'talent_acquisition.reject';
		this.modalConfigInput.validation.required = true;
		const modalReference = this.modalService.open(ReasonInputModalComponent);
		modalReference.componentInstance.config = this.modalConfigInput;
		modalReference.componentInstance.enableNotifyCandidate = false;
		modalReference.result.then(
			(result: { comment: string }) => {
				const stageName = this.getCurrentStageName(sharedOffer);
				if (result) {
					this.isLoading = true;
					this.rejectOffer(sharedOffer._id, result.comment, stageName);
				}
			},
			() => {},
		);
	}

	openAcceptOfferModal(sharedOffer: SharedOffersModel): void {
		this.isRequiredApproveOfferFieldsLoading = true;
		const offerId = sharedOffer._id;
		const stageName = this.getCurrentStageName(sharedOffer);
		this.applicationDetailService.requiredApproveOfferFields({ offerId, query: 'signature=true' }).subscribe(
			data => {
				const modal = this.modalService.open(AcceptOfferModalComponent, { centered: true });
				modal.componentInstance.isSignatureRequired = data.signature;
				modal.componentInstance.isInitialSignatureRequired = data.initial_signature;
				modal.componentInstance.isApproveReasonRequired = this.websiteSettings?.acceptance_reason_required;
				modal.componentInstance.stageName = stageName;
				this.isRequiredApproveOfferFieldsLoading = false;
				modal.result.then(
					result => {
						if (result) {
							this.isLoading = true;
							this.acceptOffer(offerId, result, stageName);
						}
					},
					() => {},
				);
			},
			() => {
				this.isRequiredApproveOfferFieldsLoading = false;
			},
		);
	}

	rejectOffer(offerId: string, reason: string, stageName: string): void {
		this.applicationDetailService
			.offerActionForApprovers({
				status: 0,
				reason,
				offerId,
			})
			.subscribe(
				() => {
					this.offerUpdated.emit();
					this.toastService.show(
						this.translateService.instant('talent_acquisition.stage_name_rejected_successfully', {
							stageName: capitalizeSentences(stageName),
						}),
						{
							classname: 'bg-success text-light',
						},
					);
				},
				_ => {
					this.isLoading = false;
				},
			);
	}

	findMoveToOfferStageTime() {
		this.moveToOfferStageTime = this.sharedOffersItem.job_application.stages?.reverse()?.find(stage => {
			return stage.stage._id === this.sharedOffersItem.stage._id;
		})?.at;
	}

	viewJobDetails(jobId: string): void {
		this.router.navigateByUrl(`/jobs/details/${jobId}`);
	}

	openApproversModal(): void {
		const modalReference = this.modalService.open(ApproversModalV2Component);
		modalReference.componentInstance.steps = this.steps;

		modalReference.componentInstance.approvers = this.sharedOffersItem.approvers;
		if (this.isStatusRejected) {
			modalReference.componentInstance.reasonClicked.subscribe(() => {
				this.openReasonMessageModal();
			});
		}
	}

	openOfferLetterModal(sharedOffersItem: SharedOffersModel): void {
		this.offerLetterService.getOfferContent({ id: sharedOffersItem._id }).subscribe((offer: OfferLetterContent) => {
			const modalReference = this.modalService.open(ModalComponent, { size: 'xl' });
			modalReference.componentInstance.header = this.translateService.instant(
				'talent_acquisition.offer_preview_v1',
				{
					stage_offer_name: sharedOffersItem.routing_doc_file
						? sharedOffersItem?.routing_doc?.name
						: sharedOffersItem?.offer_letter?.name,
				},
			);
			modalReference.componentInstance.body = this.offerLetterService.replaceOfferLetterVariables(
				offer.routing_doc_content ? offer.routing_doc_content : offer.offer_letter_content,
			);
			modalReference.componentInstance.isSubmitButtonShown = false;
		});
	}

	openReasonMessageModal(): void {
		const modalReference = this.modalService.open(ModalComponent, { size: 'md' });
		modalReference.componentInstance.header = this.translateService.instant('talent_acquisition.reason_v2');
		modalReference.componentInstance.isSubmitButtonShown = false;
		modalReference.componentInstance.body = this.reasonMessage;
	}

	getSharedOffersApprovalStatuses(): void {
		const {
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
		} = this.jobsV2Service.getSharedOffersApprovalStatuses({
			sharedOffersItem: this.sharedOffersItem,
			isSharedWithCandidate: this.isSharedWithCandidate,
			isSuperAdmin: this.isSuperAdmin,
			isSiteEmployer: this.isSiteEmployer,
		});

		if (!this.isSharedWithCandidate) {
			this.isCanAcceptRejectOffer = isCanAcceptRejectOffer;
			this.isStatusRejected = isStatusRejected;
			this.isStatusApproved = isStatusApproved;
			this.isStatusPending = isStatusPending;
			this.isStatusExpired = isStatusExpired;
			this.isStatusAccepted = isAcceptedByApprovers;
		} else {
			this.isCandidateStatusRejected = isCandidateStatusRejected;
			this.isCandidateStatusAccepted = isCandidateStatusAccepted;
			this.isCandidateStatusPending = isCandidateStatusPending;
			this.isOfferApproverStatusPending = isOfferApproverStatusPending;
			this.isCandidateOfferStatusExpired = isCandidateOfferStatusExpired;
		}
		this.isCandidateStatusesNotFound = isCandidateStatusesNotFound;
	}

	shareOfferWithCandidate({
		selectedOfferId,
		expiry_date,
		isApproversFirst,
		modal,
	}: {
		selectedOfferId: string;
		isApproversFirst: boolean;
		expiry_date?: string;
		modal: NgbModalRef;
	}): void {
		this.isLoading = true;
		this.applicationDetailService.shareOfferLetter({ selectedOfferId, expiry_date, isApproversFirst }).subscribe(
			() => {
				this.offerUpdated.emit();
				this.showToastMessage('talent_acquisition.stage_name_shared_with_candidate');
				this.modalService.dismissAll();
			},
			() => {
				modal.componentInstance.isSubmitting = false;
				this.isLoading = false;
			},
			() => {},
		);
	}
	showToastMessage(message: string): void {
		this.toastService.show(
			this.translationService.instant(message, {
				stageName: capitalizeSentences(this.getCurrentStageName(this.sharedOffersItem)),
			}),
			{
				classname: 'bg-success text-light',
			},
		);
	}
	get isOnHoldApplication(): boolean {
		return this.talentAcquisitionService.isOnHoldApplication({
			application: this.sharedOffersItem.job_application,
		});
	}
}
