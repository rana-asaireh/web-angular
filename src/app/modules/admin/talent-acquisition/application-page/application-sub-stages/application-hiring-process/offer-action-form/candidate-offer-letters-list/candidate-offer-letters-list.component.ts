import { Component, Input, EventEmitter, OnInit, Output, ViewChild, OnChanges, SimpleChanges } from '@angular/core';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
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
import { MODAL_TYPES, ModalComponent } from '@shared/components/modal/modal.component';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { DROPDOWN_VALUES, DROPDOWN_VALUES_SECTION_TYPES, INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { Timezone } from '@shared/models/timezones.model';
import { TimezonesService } from '@shared/services/timezones/timezones.service';
import { dateToTimeZoneUTC, generateDateObject } from '@shared/utilities/dates';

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
			this.checkOfferActions();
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
		this.checkOfferActions();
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
			.getApplicationOffersHistory(this.applicationId, this.currentStageId, true)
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

		this.withRoutingDoc = currentClonedStage?.with_routing_doc ? currentClonedStage?.with_routing_doc : false;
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
		const modalReference = this.loadInvitationModal();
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

	loadInvitationModal(): NgbModalRef {
		const modalReference = this.modalService.open(ModalComponent);
		modalReference.componentInstance.header = this.translateService.instant(
			'talent_acquisition.onsite_invitation_header',
		);
		modalReference.componentInstance.body = this.translateService.instant(
			'talent_acquisition.onsite_invitation_body',
		);
		modalReference.componentInstance.type = MODAL_TYPES.FORM;
		modalReference.componentInstance.confirmationType = 'submit';
		const minDate = new Date();
		minDate.setDate(minDate.getDate() + 2);
		modalReference.componentInstance.inputs = [
			{
				key: 'location',
				label: 'talent_acquisition.location',
				type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
				dropdown_values_key: DROPDOWN_VALUES.LOCATIONS,
				dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
				validations: {
					exists: true,
				},
			},
			{
				key: 'date',
				label: 'talent_acquisition.date',
				type: INPUT_BUILDER_TYPES.DATE,
				validations: {
					min: generateDateObject(minDate),
					exists: true,
				},
			},
			{
				key: 'time',
				label: 'talent_acquisition.time',
				type: INPUT_BUILDER_TYPES.TIME_PICKER,
				validations: {
					exists: true,
				},
			},
			{
				key: 'timezone',
				label: 'talent_acquisition.timezone',
				type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
				options: this.timezoneOptions.map(timezone => {
					return {
						_id: timezone.name,
						option: this.translateService.instant(`interview.timezone.${timezone.name}`),
					};
				}),
				validations: {
					exists: true,
				},
			},
		] as DynamicInput[];

		return modalReference;
	}

	checkIfCanSendInvitationOffer(): boolean {
		const activeOfferOnsiteInvitationStatus = this.activeOffer?.onsite_invitation?.status;
		return (
			this.isOfferInvitationEnabled &&
			(!activeOfferOnsiteInvitationStatus ||
				activeOfferOnsiteInvitationStatus === OFFER_INVITATION_STATUS.EXPIRED)
		);
	}

	checkOfferActions(): void {
		const canShareOfferToSeeker = this.checkIfcanShareOfferToCandidate();
		this.canShareOfferToApprovers = this.checkIfCanShareOfferToApprovers();
		this.canShareOfferToCandidate = this.checkIfCanShareOffer({
			canShareOffer: canShareOfferToSeeker,
		});
		this.canSendOfferInvitation = canShareOfferToSeeker && this.checkIfCanSendInvitationOffer();
		this.isResendOfferInvitation =
			this.isOfferInvitationEnabled &&
			[OFFER_INVITATION_STATUS.REJECTED, OFFER_INVITATION_STATUS.EXPIRED].includes(
				this.activeOffer.onsite_invitation?.status ?? OFFER_INVITATION_STATUS.ACCEPTED,
			);
	}

	checkIfcanShareOfferToCandidate(): boolean {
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
