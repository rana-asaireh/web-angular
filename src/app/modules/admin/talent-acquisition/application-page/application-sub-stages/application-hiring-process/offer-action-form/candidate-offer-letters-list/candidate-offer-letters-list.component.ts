import { Component, Input, EventEmitter, OnInit, Output, ViewChild, OnChanges, SimpleChanges } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { Approver, HireOfferModel, HiringOfferModel } from '@shared/models/hiring-offer.model';
import { downloadFile } from '@shared/utilities/download-file';
import { Stage } from '@shared/models/stages.model';
import { apiPaths } from '@shared/api-paths';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { Applicant } from '@shared/models/applicant';
import { OnSiteCandidateSignatureComponent } from '../on-site-candidate-signature/on-site-candidate-signature.component';
import { ShareOfferModalComponent } from './share-offer-modal/share-offer-modal.component';
import { OFFER_INVITATION_STATUS, SHARED_ITEM_STATUS, TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { ApplicationDetailService } from '../../../../application-detail.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { capitalizeSentences } from '@shared/utilities/string';
import { Timezone } from '@shared/models/timezones.model';
import { TimezonesService } from '@shared/services/timezones/timezones.service';
import { dateToTimeZoneUTC } from '@shared/utilities/dates';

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

	constructor(
		public modalService: NgbModal,
		public translateService: TranslateService,
		private websiteSettingsService: WebsiteSettingsService,
		private currentUserService: CurrentUserService,
		private applicationDetailService: ApplicationDetailService,
		private toastService: ToastService,
		private translationService: TranslateService,
		private timezoneService: TimezonesService,
	) {}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes?.activeOffer?.currentValue) {
			this.getWebsiteSettings();
			this.getAllowedOfferActions();
		}
	}

	ngOnInit(): void {
		this.initRoles();
		this.getWebsiteSettings();
		if (this.isOfferInvitationEnabled) {
			this.loadTimeZones();
		}
		this.currentStageClone = this.jobPost.stages_clone.find((stage: Stage) => {
			return stage._id === this.application?.current_stage.stage._id;
		});
		this.canUpdateApprovers = this.currentUserService.hasPermission(ADMIN_ROLES.JOB_APPLICATION_UPDATE_APPROVERS);
		this.currentStageClone = this.jobPost.stages_clone.find((stage: Stage) => {
			return stage._id === this.application?.current_stage.stage._id;
		});
		this.showStageToView();
		this.getAllowedOfferActions();
	}

	loadTimeZones(): void {
		this.timezoneService.loadTimeZones().subscribe(data => {
			this.timezoneOptions = data;
		});
	}

	initRoles() {
		this.canDoActionOnJobApplication = this.currentUserService.canDoActionOnJobApplication();
	}

	showStageToView(): void {
		if (!this.editableMode && this.stageToView) {
			this.currentStageId = this.stageToView?._id;
		}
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
			.getApplicationOffersHistory(this.applicationId, this.currentStageId, this.editableMode)
			.subscribe((data: HireOfferModel[]) => {
				if (data?.[0]?.[offerType]) {
					downloadFile(
						apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(data?.[0]?.[offerType])),
					);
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

	showShareOfferModal(offerId: string, isApproversFirst: boolean, isSiteSignature = false): void {
		this.selectedOfferId = offerId;
		const modal = this.modalService.open(ShareOfferModalComponent, { centered: true });
		modal.componentInstance.approversList = this.activeOffer.approvers.filter((approver: Approver) => {
			return approver.approver;
		});
		modal.componentInstance.approversUpdated = this.activeOffer.approvers_updated;
		modal.componentInstance.isApproversFirst = isApproversFirst;
		modal.componentInstance.isApproversFirstFromActiveOffer = this.activeOffer.approvers_first;
		modal.componentInstance.stageName = capitalizeSentences(this.stageName);
		modal.result
			.then((data: any) => {
				this.offerApproversUpdated.emit({
					approvers: data,
					applicationId: this.applicationId,
					selectedOfferId: this.selectedOfferId,
					approversUpdated: this.activeOffer.approvers_updated,
					isApproversFirst,
					updatedApproversThroughShareWithCandidateModal:
						!isApproversFirst && data.length && data[0].approver,
					isSiteSignature,
				});
			})
			.catch(() => {})
			.finally();
	}

	regenerateNewOffer(): void {
		this.regenerateNewOfferClicked.emit();
	}

	canGenerateNewOffer(): boolean {
		return (
			!this.activeOffer ||
			this.activeOffer.approved_by_approvers === 0 ||
			this.activeOffer.approved_by_jobseeker.approved === 0 ||
			(this.activeOffer.shared_with_approvers &&
				!this.activeOffer.shared_with_candidate &&
				this.activeOffer.approved_by_approvers === 1 &&
				!this.activeOffer?.approvers?.length) ||
			(!this.activeOffer.shared_with_approvers && !this.activeOffer.shared_with_candidate)
		);
	}

	checkIfCanShareOfferToApprovers(): boolean {
		return !!(
			((this.activeOffer.approvers_first || this.currentStageClone?.skip_candidate_action) &&
				!this.activeOffer.shared_with_approvers) ||
			(!this.activeOffer.approvers_first &&
				this.activeOffer.approved_by_jobseeker.approved === 1 &&
				this.activeOffer.approved_by_jobseeker.approved !== 1 &&
				this.activeOffer.approved_by_approvers !== 1)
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
		this.canShareOfferToApprovers = this.checkIfCanShareOfferToApprovers();
		this.canShareOfferToCandidate = this.checkIfCanShareOfferToCandidate();
		this.canDoOnsiteSignatureAction = this.checkIfCanShareOffer({
			canShareOffer: this.canShareOfferToCandidate,
		});
		this.canSendOfferInvitation = this.canShareOfferToCandidate && this.checkIfCanSendInvitationOffer();
		this.isResendOfferInvitation =
			this.isOfferInvitationEnabled &&
			[OFFER_INVITATION_STATUS.REJECTED, OFFER_INVITATION_STATUS.EXPIRED].includes(
				this.activeOffer.onsite_invitation?.status ?? OFFER_INVITATION_STATUS.ACCEPTED,
			);
	}

	checkIfCanShareOfferToCandidate(): boolean {
		if (this.currentStageClone?.skip_candidate_action) {
			return false;
		}
		return (
			(!this.activeOffer.approvers_first &&
				this.activeOffer.approved_by_jobseeker.approved === SHARED_ITEM_STATUS.WAITING &&
				this.activeOffer.approved_by_approvers !== 0) ||
			(this.activeOffer.approvers_first &&
				this.activeOffer.shared_with_approvers === true &&
				this.activeOffer.approved_by_approvers === 1 &&
				this.activeOffer.approved_by_jobseeker.approved === SHARED_ITEM_STATUS.WAITING)
		);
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
				? this.showShareOfferModal(offerId, false, true)
				: this.showShareOfferModal(offerId, this.activeOffer?.approvers_first, true);
		} else {
			const modal = this.modalService.open(OnSiteCandidateSignatureComponent, { centered: true });
			modal.componentInstance.jobOffer = this.activeOffer;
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
