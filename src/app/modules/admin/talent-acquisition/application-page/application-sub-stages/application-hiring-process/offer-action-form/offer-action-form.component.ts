import {
	Component,
	Input,
	OnChanges,
	OnInit,
	SimpleChanges,
	Output,
	EventEmitter,
	ChangeDetectorRef,
} from '@angular/core';
import { ApplicationDetailService } from '../../../application-detail.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import {
	Approver,
	HiringOfferModel,
	inviteCandidateForOnsiteSignaturePayload,
} from '@shared/models/hiring-offer.model';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { Applicant } from '@shared/models/applicant';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { TalentAcquisitionService } from '../../../../services/talent-acquisition.service';
import { Stage } from '@shared/models/stages.model';
import { JOB_OFFER_LINK_TYPES } from '@shared/constants/general';
import { capitalizeSentences } from '@shared/utilities/string';
import { BenefitsDetails } from '@shared/models/benefits.model';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { OfferInvitationHistoryModalComponent } from './offer-invitation-history-modal/offer-invitation-history-modal.component';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { Subject, takeUntil } from 'rxjs';

@Component({
	selector: 'hyr-offer-action-form',
	templateUrl: './offer-action-form.component.html',
	styleUrls: ['./offer-action-form.component.scss'],
})
export class OfferActionFormComponent implements OnInit, OnChanges {
	@Input() editableMode = true;
	@Input() currentStageToView: Stage | undefined;
	@Input() applicationId = '';
	@Input() application!: Applicant;
	@Input() jobPost!: JobPostGETModel;
	@Input() activeOffer: any;
	@Input() websiteSettings!: WebsiteSettings;
	@Output() offerUpdated: EventEmitter<any> = new EventEmitter();
	@Output() offerApproved = new EventEmitter<boolean>();
	isOffersListShown = false;
	loaded = false;
	isGenerateNewOfferDisabled = true;
	isGeneratingNewOfferLabel = false;
	isOfferApprovedByApprovers = false;
	isOfferApprovedByJobseeker = false;
	isOfferEditModeActive = false;
	isOnsiteSignatureInvitationEnabled = false;
	hasOnsiteInvitationStatus = false;
	stageToView!: Stage;
	currentStageName = '';
	canDoActionOnJobApplication = false;
	subscriptionSubject = new Subject<void>();

	constructor(
		private applicationDetailService: ApplicationDetailService,
		private toastService: ToastService,
		private translationService: TranslateService,
		private currentUserService: CurrentUserService,
		private talentAcquisitionService: TalentAcquisitionService,
		private ref: ChangeDetectorRef,
		private ngbModalService: NgbModal,
	) {}

	ngOnInit(): void {
		this.initRoles();
		this.isOnsiteSignatureInvitationEnabled = this.websiteSettings?.enable_onsite_offer_invitation;
	}

	initRoles() {
		this.canDoActionOnJobApplication = this.currentUserService.canDoActionOnJobApplication();
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes.currentStageToView && changes.currentStageToView.currentValue) {
			this.subscriptionSubject.next();
			this.getStageToView();
		}
	}

	inviteCandidateForOnsiteSignature(body: inviteCandidateForOnsiteSignaturePayload): void {
		this.applicationDetailService.inviteCandidateForOnsiteSignature({ body }).subscribe(() => {
			this.getApplicationOffers();
			this.toastService.show(
				this.translationService.instant('talent_acquisition.candidate_invited_successfully'),
				{
					classname: 'bg-success text-light',
				},
			);
		});
	}

	OpenOfferInvitationHistory(): void {
		this.applicationDetailService
			.getOfferHistoryInvitations({ offerId: this.activeOffer._id })
			.subscribe(onsiteInvitations => {
				const modalReference = this.ngbModalService.open(OfferInvitationHistoryModalComponent, { size: 'xl' });
				modalReference.componentInstance.onsiteInvitations = onsiteInvitations;
			});
	}

	getStageToView(): void {
		if (!this.editableMode) {
			this.talentAcquisitionService.stageToViewObservable$.subscribe((stageToView: any) => {
				this.stageToView = stageToView;
				this.getApplicationOffers();
			});
		} else {
			if (this.currentStageToView) {
				this.stageToView = this.currentStageToView;
				this.getApplicationOffers();
			}
		}
		this.currentStageName =
			this.stageToView?.translations?.[this.currentUserService.getCurrentLanguage()?.toUpperCase()]?.name ||
			this.stageToView?.name ||
			this.translationService.instant('job_seeker.offer');
	}

	offerSubmitted($event: {
		offer_letter: string;
		offer_letter_content: string;
		routing_doc: string;
		routing_doc_content: string;
		salary_to_be_offered: string;
		show_yearly_benefits: string;
		salary_scale_units: (string | null)[];
		benefits_details: BenefitsDetails;
	}): void {
		const { benefits_details, ...offerRelatedData } = $event;
		if (this.applicationId) {
			if (!offerRelatedData.salary_scale_units.length) {
				offerRelatedData.salary_scale_units.push(null);
			}
			this.applicationDetailService.generateOfferLetter(this.applicationId, offerRelatedData).subscribe(
				({ _id, job_application, stage }: { _id: string; job_application: string; stage: string }) => {
					this.isGenerateNewOfferDisabled = false;
					this.isGeneratingNewOfferLabel = false;
					this.getApplicationOffers();
					this.createOfferBenefits({
						payload: {
							benefits_details,
							job_application,
							stage,
						},
						job_offer: _id,
					});

					this.toastService.show(
						this.translationService.instant('talent_acquisition.offer_letter_generated_successfully'),
						{
							classname: 'bg-success text-light',
						},
					);
					if (offerRelatedData.routing_doc) {
						this.offerUpdated.emit({ count: 2, type: 'updateCounter' });
					} else {
						this.offerUpdated.emit({ count: 1, type: 'updateCounter' });
					}
				},
				() => {
					this.isOfferEditModeActive = false;
					this.isGenerateNewOfferDisabled = false;
					this.isGeneratingNewOfferLabel = false;
				},
			);
		}
	}

	// 0 rejected 1 accepted 2 pending 3 waiting
	getApplicationOffers(): void {
		if (this.applicationId) {
			this.isOfferApprovedByJobseeker = false;
			this.isOfferApprovedByApprovers = false;
			const currentStage = this.editableMode ? this.application.current_stage.stage._id : this.stageToView?._id;
			if (currentStage) {
				this.applicationDetailService
					.getApplicationOffersHistory(this.applicationId, currentStage, this.editableMode)
					.pipe(takeUntil(this.subscriptionSubject))
					.subscribe((data: HiringOfferModel[]) => {
						// if the request to get active then fill active offer
						this.activeOffer = !this.editableMode
							? data?.[0]
							: data.find((offer: HiringOfferModel) => {
									return offer.active_offer;
							  });
						const onsiteInvitationStatus = this.activeOffer?.onsite_invitation?.status;
						this.hasOnsiteInvitationStatus =
							this.isOnsiteSignatureInvitationEnabled &&
							(onsiteInvitationStatus || onsiteInvitationStatus === 0);

						// if no active offer then show offer form
						if (!this.activeOffer) {
							this.isOffersListShown = false;
						} else {
							this.isOffersListShown = true;
							this.activeOffer?.approvers.sort((firstApprover: Approver, secondApprover: Approver) => {
								return firstApprover.order - secondApprover.order;
							});
							const currentStageClone = this.jobPost.stages_clone?.find(
								(stage: Stage) => stage._id === this.activeOffer.stage,
							);
							if (this.activeOffer.approved_by_approvers === 1 || !this.activeOffer.approvers.length) {
								this.isOfferApprovedByApprovers = true;
							}
							if (
								this.activeOffer.approved_by_jobseeker.approved === 1 ||
								currentStageClone?.skip_candidate_action
							) {
								this.isOfferApprovedByJobseeker = true;
							}
							if (this.isOfferApprovedByApprovers && this.isOfferApprovedByJobseeker) {
								this.offerApproved.emit(true);
							} else {
								this.offerApproved.emit(false);
							}
						}

						this.loaded = true;
					});
			}
		}
	}

	offerShared($event: any): void {
		this.applicationDetailService.shareOfferLetter($event).subscribe(
			(response: { data: any; type: string }) => {
				this.getApplicationOffers();
				if (response.type === JOB_OFFER_LINK_TYPES.SHARE_WITH_APPROVERS && $event.approvers?.length) {
					this.toastMessage('talent_acquisition.stage_name_shared_with_approver');
				}
				if (response.type === JOB_OFFER_LINK_TYPES.SHARE_WITH_CANDIDATE) {
					this.toastMessage('talent_acquisition.stage_name_shared_with_candidate');
				}
				this.ngbModalService.dismissAll();
			},
			() => {
				this.enableButtonsInModal({ activeModal: $event.activeModal });
			},
		);
	}

	isGenerateChanged(event: {
		isGenerateNewOfferDisabled?: boolean;
		isGeneratingNewOfferLabel?: boolean;
		isOfferEditModeActive?: boolean;
	}): void {
		this.isGenerateNewOfferDisabled =
			event.isGenerateNewOfferDisabled !== undefined
				? event.isGenerateNewOfferDisabled
				: this.isGenerateNewOfferDisabled;
		this.isGeneratingNewOfferLabel =
			event.isGeneratingNewOfferLabel !== undefined
				? event.isGeneratingNewOfferLabel
				: this.isGeneratingNewOfferLabel;
		this.isOfferEditModeActive =
			event.isOfferEditModeActive !== undefined ? event.isOfferEditModeActive : this.isOfferEditModeActive;
		this.ref.detectChanges();
	}

	enableButtonsInModal({ activeModal }: { activeModal: NgbModalRef }): void {
		activeModal.componentInstance.isSubmitting = false;
	}

	offerApproversUpdated($event: any): void {
		const canUpdateApprovers = this.currentUserService.hasPermission(ADMIN_ROLES.JOB_APPLICATION_UPDATE_APPROVERS);
		if (
			canUpdateApprovers &&
			!$event.approversUpdated &&
			// in case if approvers updated or removed the approvers, then update offer approvers
			($event.approvers?.levels?.length || this.activeOffer?.approvers?.length)
		) {
			this.applicationDetailService.updateOfferApprovers($event).subscribe(
				() => {
					this.toastMessage('talent_acquisition.stage_name_approvers_updated_successfully'); //
					if ($event.updatedApproversThroughShareWithCandidateModal) {
						this.getApplicationOffers();
						if (this.activeOffer?.approvers_first && $event.approvers?.levels?.length) {
							this.toastMessage('talent_acquisition.stage_name_shared_with_approver');
						}
					} else if (!$event.isSiteSignature || $event.isApproversFirst) {
						this.offerShared({
							selectedOfferId: $event.selectedOfferId,
							isApproversFirst: $event.isApproversFirst,
							approversUpdated: $event.approversUpdated,
							canUpdateApprovers,
							expiry_date: $event.expiry_date,
							activeModal: $event.activeModal,
						});
					} else {
						this.getApplicationOffers();
					}
					this.ngbModalService.dismissAll();
				},
				() => {
					this.enableButtonsInModal({ activeModal: $event.activeModal });
				},
			);
		} else {
			this.offerShared({
				selectedOfferId: $event.selectedOfferId,
				isApproversFirst: $event.isApproversFirst,
				expiry_date: $event.expiry_date,
				activeModal: $event.activeModal,
			});
		}
	}

	regenerateNewOfferClicked(): void {
		this.isOffersListShown = false;
	}

	toastMessage(message: string): void {
		this.toastService.show(
			this.translationService.instant(message, { stageName: capitalizeSentences(this.currentStageName) }),
			{
				classname: 'bg-success text-light',
			},
		);
	}

	createOfferBenefits({
		payload,
		job_offer,
	}: {
		payload: {
			stage: string;
			job_application: string;
			benefits_details: BenefitsDetails;
		};
		job_offer: string;
	}): void {
		this.applicationDetailService.createOfferBenefits({ payload, job_offer }).subscribe();
	}
}
