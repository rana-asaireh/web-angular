import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges, ViewChild } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { HireOfferModel, HiringOfferModel } from '@shared/models/hiring-offer.model';
import { Stage } from '@shared/models/stages.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { Applicant } from '@shared/models/applicant';
import { OnSiteCandidateSignatureComponent } from '../on-site-candidate-signature/on-site-candidate-signature.component';
import { OFFER_INVITATION_STATUS, TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { ApplicationDetailService } from '../../../../application-detail.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { capitalizeSentences } from '@shared/utilities/string';
import { Timezone } from '@shared/models/timezones.model';
import { TimezonesService } from '@shared/services/timezones/timezones.service';
import { dateToTimeZoneUTC } from '@shared/utilities/dates';
import { OfferService } from '@shared/services/offer/offer.service';
import { SharedOffersModel } from '@shared/models/shared-offers.model';
import { FilesService } from '@shared/services/files.service';

@Component({
	selector: 'hyr-candidate-offer-letters-list',
	templateUrl: './candidate-offer-letters-list.component.html',
	styleUrls: ['./candidate-offer-letters-list.component.scss'],
})
export class CandidateOfferLettersListComponent implements OnInit, OnChanges {
	@Output() offerShared = new EventEmitter<any>();
	@Output() offerApproversUpdated = new EventEmitter<any>();
	@Output() regenerateNewOfferClicked = new EventEmitter<any>();
	@Output() inviteCandidateClicked = new EventEmitter();
	@Output() offerUpdated = new EventEmitter<void>();
	@Input() stageToView: Stage | undefined;
	@Input() editableMode = true;
	@Input() activeOffer!: HiringOfferModel;
	@Input() applicationId!: string;
	@Input() application!: Applicant;
	@Input() currentStageId = '';
	@Input() jobPost!: JobPostGETModel;
	@Input() stageName = '';
	@ViewChild('offersHistoryListModal') offersHistoryListModal: any;
	canShareOfferToApprovers = false;
	canShareOfferToCandidate = false;
	canDoOnsiteSignatureAction = false;
	canSendOfferInvitation = false;
	isResendOfferInvitation = false;
	isOfferInvitationEnabled = false;
	timezoneOptions: Timezone[] = [];
	canUpdateApprovers = false;
	currentStageClone?: Stage;
	selectedOfferId = '';
	websiteSettings!: WebsiteSettings;
	withRoutingDoc = false;
	OFFER_TYPE = {
		OFFER_LETTER: 'offer_file',
		ROUTING_DOC: 'routing_doc_file',
	};
	canDoActionOnJobApplication = false;
	canReShareOfferToCandidate = false;

	constructor(
		public modalService: NgbModal,
		public translateService: TranslateService,
		private websiteSettingsService: WebsiteSettingsService,
		private currentUserService: CurrentUserService,
		private applicationDetailService: ApplicationDetailService,
		private toastService: ToastService,
		private translationService: TranslateService,
		private timezoneService: TimezonesService,
		private offerService: OfferService,
		private filesService: FilesService,
	) {}

	ngOnInit(): void {
		this.initRoles();
		this.getWebsiteSettings();
		if (this.isOfferInvitationEnabled) {
			this.loadTimeZones();
		}
		this.canUpdateApprovers = this.currentUserService.hasPermission(ADMIN_ROLES.JOB_APPLICATION_UPDATE_APPROVERS);
		this.getAllowedOfferActions();
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes?.activeOffer?.currentValue) {
			this.getWebsiteSettings();
			this.getAllowedOfferActions();
		}
	}

	loadTimeZones(): void {
		this.timezoneService.loadTimeZones().subscribe(data => {
			this.timezoneOptions = data;
		});
	}

	initRoles() {
		this.canDoActionOnJobApplication = this.currentUserService.canDoActionOnJobApplication();
	}

	getWebsiteSettings(): void {
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
		this.isOfferInvitationEnabled = this.websiteSettings.enable_onsite_offer_invitation;
		if (this.websiteSettings.show_routing_docs) {
			this.isOfferWithRoutingDoc();
		}
	}

	previewOffer(offerType: string): void {
		this.applicationDetailService
			.getApplicationOffersHistory(
				this.applicationId,
				this.editableMode ? this.currentStageId : this.stageToView?._id || '',
				this.editableMode,
			)
			.subscribe((data: HireOfferModel[]) => {
				const fileKey = data?.[0]?.[offerType];
				if (fileKey) {
					this.filesService.openFile({ fileKey: encodeURIComponent(fileKey) });
				} else {
					this.toastService.show(this.translationService.instant('talent_acquisition.no_' + offerType), {
						classname: 'bg-danger text-light',
						delay: TOAST_DEFAULT_DELAY,
					});
				}
			});
	}

	isOfferWithRoutingDoc(): void {
		const currentClonedStage = this.jobPost.stages_clone.find((stage: Stage) => {
			return stage._id === this.application?.current_stage.stage._id;
		});

		this.withRoutingDoc = !!(this.editableMode
			? currentClonedStage?.with_routing_doc
			: this.stageToView?.with_routing_doc);
	}

	showShareOfferModal({
		offerId,
		isApproversFirst,
		isSiteSignature = false,
		isReshareOfferWithCandidate = false,
	}: {
		offerId: string;
		isApproversFirst: boolean;
		isSiteSignature?: boolean;
		isReshareOfferWithCandidate?: boolean;
	}): void {
		this.selectedOfferId = offerId;
		const { approvers_first, approvers_updated, approvers, shared_with_approvers } = this.activeOffer;
		const approversList = approvers.filter(({ approver }) => approver);
		const modal = this.offerService.openShareWithCandidateModal({
			isApproversFirstFromActiveOffer: approvers_first,
			approvers_updated,
			isApproversFirst,
			offerStageName: capitalizeSentences(this.stageName),
			approversList,
			isReshareOfferWithCandidate,
			isSharedWithApprovers: shared_with_approvers,
		});

		modal.componentInstance.formSubmitted.subscribe((data: any) => {
			modal.componentInstance.isSubmitting = true;
			this.offerApproversUpdated.emit({
				approvers: data,
				applicationId: this.applicationId,
				selectedOfferId: this.selectedOfferId,
				approversUpdated: this.activeOffer.approvers_updated,
				isApproversFirst,
				updatedApproversThroughShareWithCandidateModal:
					!isApproversFirst && data?.levels?.length && data.levels[0].approver,
				isSiteSignature,
				expiry_date: data.expiry_date,
				activeModal: modal,
			});
		});
	}

	regenerateNewOffer(): void {
		this.regenerateNewOfferClicked.emit();
	}

	canGenerateNewOffer(): boolean {
		return (
			!this.activeOffer ||
			this.activeOffer.approved_by_approvers === 0 ||
			this.activeOffer.approved_by_jobseeker.approved === 0 ||
			this.activeOffer.expired ||
			(this.activeOffer.shared_with_approvers &&
				!this.activeOffer.shared_with_candidate &&
				this.activeOffer.approved_by_approvers === 1 &&
				!this.activeOffer?.approvers?.length) ||
			(!this.activeOffer.shared_with_approvers && !this.activeOffer.shared_with_candidate)
		);
	}

	checkIfCanShareOffer({ canShareOffer }: { canShareOffer: boolean }): boolean {
		const onsiteInvitationStatus = this.activeOffer?.onsite_invitation?.status;
		return !!(
			((this.isOfferInvitationEnabled && onsiteInvitationStatus === OFFER_INVITATION_STATUS.ACCEPTED) ||
				!this.isOfferInvitationEnabled ||
				!this.currentStageClone?.on_site_candidate_signature) &&
			canShareOffer
		);
	}

	inviteCandidate(): void {
		const modalReference = this.applicationDetailService.loadInvitationModal({ timezones: this.timezoneOptions });
		modalReference.result
			.then(data => {
				const date = dateToTimeZoneUTC(
					Date.UTC(data.date.year, data.date.month - 1, data.date.day, data.time.hour, data.time.minute, 0),
					data.timezone,
				);
				this.inviteCandidateClicked.emit({
					location: data.location,
					date,
					time_zone: data.timezone,
					job_offer_id: this.activeOffer._id,
				});
			})
			.catch();
	}

	checkIfCanSendInvitationOffer(): boolean {
		const activeOfferOnsiteInvitationStatus = this.activeOffer?.onsite_invitation?.status;
		return (
			this.isOfferInvitationEnabled &&
			!!this.currentStageClone?.on_site_candidate_signature &&
			(!activeOfferOnsiteInvitationStatus ||
				activeOfferOnsiteInvitationStatus === OFFER_INVITATION_STATUS.EXPIRED)
		);
	}

	getAllowedOfferActions(): void {
		const checkIfCanShareOfferToCandidate = this.offerService.checkIfCanShareOfferToCandidate({
			currentStageClone: this.currentStageClone,
			activeOffer: this.activeOffer,
		});
		this.currentStageClone = this.jobPost.stages_clone.find((stage: Stage) => {
			return stage._id === this.application?.current_stage.stage._id;
		});
		this.canShareOfferToApprovers = this.checkIfCanShareOfferToApprovers({
			activeOffer: this.activeOffer,
			currentStageClone: this.currentStageClone,
		});
		this.canShareOfferToCandidate = checkIfCanShareOfferToCandidate && !this.activeOffer.onsite_invitation;
		this.canReShareOfferToCandidate = this.offerService.checkIfCanReShareOfferToCandidate({
			activeOffer: this.activeOffer,
		});
		this.canDoOnsiteSignatureAction = this.checkIfCanShareOffer({
			canShareOffer: checkIfCanShareOfferToCandidate,
		});
		this.canSendOfferInvitation = this.canShareOfferToCandidate && this.checkIfCanSendInvitationOffer();
		this.isResendOfferInvitation =
			this.isOfferInvitationEnabled &&
			[OFFER_INVITATION_STATUS.REJECTED, OFFER_INVITATION_STATUS.EXPIRED].includes(
				this.activeOffer.onsite_invitation?.status ?? OFFER_INVITATION_STATUS.ACCEPTED,
			);
	}

	checkIfCanShareOfferToApprovers({
		activeOffer,
		currentStageClone,
	}: {
		activeOffer: HiringOfferModel | SharedOffersModel;
		currentStageClone?: Stage;
	}): boolean {
		const { approvers_first, shared_with_approvers } = activeOffer;
		return !!((approvers_first || currentStageClone?.skip_candidate_action) && !shared_with_approvers);
	}

	showOffersHistoryModal(): void {
		this.modalService.open(this.offersHistoryListModal, { centered: true, size: 'lg' }).result.then(
			() => {},
			() => {},
		);
	}

	showSignatureModal(offerId: string): void {
		if (!this.activeOffer.approvers_updated && this.canUpdateApprovers) {
			!this.activeOffer.approvers.length
				? this.showShareOfferModal({ offerId, isApproversFirst: false, isSiteSignature: true })
				: this.showShareOfferModal({
						offerId,
						isApproversFirst: this.activeOffer?.approvers_first,
						isSiteSignature: true,
				  });
		} else {
			const modal = this.modalService.open(OnSiteCandidateSignatureComponent, { centered: true });
			modal.componentInstance.jobOffer = this.activeOffer;
			modal.componentInstance.stage = this.currentStageClone;
			modal.componentInstance.initialSignatureRequired = false;
			modal.result.then(
				() => {
					this.offerUpdated.emit();
				},
				() => {},
			);
		}
	}
}
