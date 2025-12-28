import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { ApplicationDetailService } from '../../../../admin/talent-acquisition/application-page/application-detail.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { Applicant, JobOffer } from '@shared/models/applicant';
import { Stage } from '@shared/models/stages.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { capitalizeSentences } from '@shared/utilities/string';
import { OfferRequisitionService } from '@modules/admin/offer-settings/offer-requisition/services/offer-requisition.service';
import { FilesService } from '@shared/services/files.service';

@Component({
	selector: 'hyr-my-job-offer-stage',
	templateUrl: './my-job-offer-stage.component.html',
	styleUrls: ['./my-job-offer-stage.component.scss'],
})
export class MyJobOfferStageComponent implements OnInit {
	constructor(
		private applicationDetailService: ApplicationDetailService,
		private toastService: ToastService,
		public modalService: NgbModal,
		public translateService: TranslateService,
		private currentUserService: CurrentUserService,
		private offerRequisitionService: OfferRequisitionService,
		private filesService: FilesService,
	) {}

	@Input() jobItem!: Applicant;
	@Input() currentStage: Stage | null = null;
	@Input() websiteSettings!: WebsiteSettings;
	@ViewChild('reasonModal') reasonModal: any;
	@Output() offerUpdated = new EventEmitter();
	isOfferActionButtonShown = true;
	activeOffer: JobOffer | undefined;
	stageName = '';
	modalConfigInput = {
		labels: {
			modalTitle: 'talent_acquisition.reject_offer',
			textAreaLabel: 'talent_acquisition.reject_reason',
			confirmButtonLabel: 'talent_acquisition.reject',
			cancelButtonLabel: 'talent_acquisition.cancel',
		},
		validation: {
			required: true,
			min: 10,
			max: 255,
		},
	};
	isActionButtonDisabled = false;
	isShowOnsiteInvitation = false;

	ngOnInit(): void {
		if (this.jobItem.job_offers) {
			this.activeOffer = this.jobItem.job_offers.find((offer: JobOffer) => {
				return offer.active_offer && offer.stage === this.currentStage?._id;
			});
			this.isShowOnsiteInvitation = this.shouldShowOnsiteInvitation();
		}
		this.stageName =
			this.currentStage?.translations?.[this.currentUserService.getCurrentLanguage()?.toUpperCase()]?.name ||
			this.currentStage?.name ||
			this.translateService.instant('job_seeker.offer');
	}

	previewOffer(): void {
		if (this.activeOffer && this.activeOffer.offer_file) {
			this.filesService.downloadFile({ fileKey: encodeURIComponent(this.activeOffer.offer_file) });
		}
	}

	acceptOffer(acceptOfferData: { pad_signature?: string; signature_image?: string; reason?: string }): void {
		this.applicationDetailService
			.offerActionForSeeker({
				status: 1,
				offerId: this.activeOffer?._id,
				...(acceptOfferData && { ...acceptOfferData }),
			})
			.subscribe(
				() => {
					this.isOfferActionButtonShown = false;
					this.offerUpdated.emit();
					this.toastService.show(
						this.translateService.instant('talent_acquisition.stage_name_approved_successfully', {
							stageName: capitalizeSentences(this.stageName),
						}),
						{
							classname: 'bg-success text-light',
						},
					);
				},
				_ => {
					this.isActionButtonDisabled = false;
				},
			);
	}

	checkIfCanSeeOffer(): boolean {
		return !!(
			this.activeOffer?.approved_by_jobseeker?.approved !== 1 ||
			!this.currentStage?.candidate_signature_required ||
			(this.activeOffer.approved_by_jobseeker?.approved === 1 &&
				(this.activeOffer.approved_by_jobseeker?.pad_signature ||
					this.activeOffer.approved_by_jobseeker?.signature_image ||
					this.activeOffer.approved_by_jobseeker?.initial_pad_signature ||
					this.activeOffer.approved_by_jobseeker?.initial_signature_image))
		);
	}

	rejectOffer(reason: any): void {
		this.isActionButtonDisabled = true;
		this.applicationDetailService
			.offerActionForSeeker({
				status: 0,
				reason,
				offerId: this.activeOffer?._id,
			})
			.subscribe(
				() => {
					this.isOfferActionButtonShown = false;
					this.offerUpdated.emit();
					this.toastService.show(
						this.translateService.instant('talent_acquisition.stage_name_rejected_successfully', {
							stageName: capitalizeSentences(this.stageName),
						}),
						{
							classname: 'bg-success text-light',
						},
					);
				},
				_ => {
					this.isActionButtonDisabled = false;
				},
			);
	}

	closeModal(): void {
		this.modalService.dismissAll();
	}

	openRejectModal(): void {
		this.modalConfigInput.labels.modalTitle =
			this.translateService.instant('job_seeker.stage_name_reject_offer', {
				stageName: capitalizeSentences(this.stageName),
			}) || 'talent_acquisition.reject_offer';
		this.modalConfigInput.labels.textAreaLabel = 'talent_acquisition.reject_reason';
		this.modalConfigInput.labels.confirmButtonLabel = 'talent_acquisition.reject';
		this.modalConfigInput.validation.required = true;
		const modalReference = this.modalService.open(this.reasonModal, { centered: true });
		modalReference.result.then(
			() => {},
			() => {},
		);
	}

	openAcceptOfferModal(offerId: string): void {
		const { allowed_joining_days = [], selected_joining_dates = [] } = this.currentStage || {};
		this.offerRequisitionService
			.openAcceptOfferModal({
				offerId,
				queryParams: 'signature=true&joining_date=true',
				isApproveReasonRequired: this.websiteSettings?.acceptance_reason_required,
				stageName: this.stageName,
				allowedJoiningDays: allowed_joining_days,
				selectedJoiningDates: selected_joining_dates,
			})
			.subscribe(modal => {
				modal.result.then(
					result => {
						if (result) {
							this.isActionButtonDisabled = true;
							this.acceptOffer(result);
						}
					},
					() => {
						this.isActionButtonDisabled = false;
					},
				);
			});
	}

	modalConfirmed(event: any): void {
		this.closeModal();
		this.rejectOffer(event);
	}
	shouldShowOnsiteInvitation(): boolean {
		return !!(this.websiteSettings?.enable_onsite_offer_invitation && this.activeOffer?.onsite_invitation);
	}
}
