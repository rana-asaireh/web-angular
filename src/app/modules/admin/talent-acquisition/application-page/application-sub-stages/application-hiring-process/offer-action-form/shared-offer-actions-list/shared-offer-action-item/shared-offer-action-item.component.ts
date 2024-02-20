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
import { viewFile } from '@shared/utilities/download-file';
import { ApplicationDetailService } from '../../../../../application-detail.service';
import { capitalizeSentences } from '@shared/utilities/string';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
	selector: 'hyr-shared-offer-action-item',
	templateUrl: './shared-offer-action-item.component.html',
	styleUrls: ['./shared-offer-action-item.component.scss'],
})
export class SharedOfferActionItemComponent implements OnInit {
	@Input() sharedOffers!: JobOffers;
	@Input() websiteSettings?: WebsiteSettings;
	@Output() offerUpdated: EventEmitter<{ offer: JobOffers; limit: number }> = new EventEmitter();
	@Output() viewMoreClicked: EventEmitter<{ offer: JobOffers; page: number }> = new EventEmitter();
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
	isSiteEmployer = false;
	canViewEvaluationForms = false;
	canViewApplicationDocuments = false;
	page = 1;

	constructor(
		private modalService: NgbModal,
		private applicationDetailService: ApplicationDetailService,
		private toastService: ToastService,
		private translateService: TranslateService,
		private currentUserService: CurrentUserService,
		private router: Router,
		private route: ActivatedRoute,
	) {}

	ngOnInit(): void {
		this.loadPermissions();
	}
	getCurrentStageName(sharedOffer: SharedOffersModel): string {
		return this.applicationDetailService.getCurrentStageName(
			sharedOffer?.job_post?.stages_clone,
			sharedOffer.stage._id,
		);
	}
	loadPermissions(): void {
		this.currentUserId = this.currentUserService.getUserData().user?._id;
		this.isSuperAdmin = this.currentUserService.isSuperAdmin();
		this.isSiteEmployer = this.currentUserService.isSiteEmployer();
		this.canViewEvaluationForms = this.currentUserService.hasPermission(
			ADMIN_ROLES.JOB_OFFER_VIEW_EVALUATION_FORMS,
		);
		this.canViewApplicationDocuments = this.currentUserService.hasPermission(
			ADMIN_ROLES.JOB_OFFER_VIEW_UPLOADED_DOCUMENTS,
		);
	}

	previewOffer(fileName: string): void {
		const file = apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(fileName));
		viewFile(file, fileName, this.route, this.router);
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
				this.offerUpdated.emit({ offer: this.sharedOffers, limit: this.page * 10 });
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
				this.sharedOffers.isLoading = false;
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
					this.sharedOffers.isLoading = true;
					this.rejectOffer(sharedOffer._id, result.comment, stageName);
				}
			},
			() => {},
		);
	}

	openAcceptOfferModal(sharedOffer: SharedOffersModel): void {
		const offerId = sharedOffer._id;
		const stageName = this.getCurrentStageName(sharedOffer);
		this.applicationDetailService
			.requiredApproveOfferFields({ offerId, query: 'signature=true' })
			.subscribe(data => {
				const modal = this.modalService.open(AcceptOfferModalComponent, { centered: true });
				modal.componentInstance.isSignatureRequired = data.signature;
				modal.componentInstance.isInitialSignatureRequired = data.initial_signature;
				modal.componentInstance.isApproveReasonRequired = this.websiteSettings?.acceptance_reason_required;
				modal.componentInstance.stageName = stageName;
				modal.result.then(
					result => {
						if (result) {
							this.sharedOffers.isLoading = true;
							this.acceptOffer(offerId, result, stageName);
						}
					},
					() => {},
				);
			});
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
					this.offerUpdated.emit({ offer: this.sharedOffers, limit: this.page * 10 });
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
					this.sharedOffers.isLoading = false;
				},
			);
	}

	findMoveToOfferStageTime(sharedOffer: SharedOffersModel): Date | undefined {
		const offerStage = sharedOffer.job_application.stages?.find(stage => {
			return stage.stage === sharedOffer.stage._id;
		});
		return offerStage?.at;
	}

	viewMore(): void {
		this.page++;
		this.viewMoreClicked.emit({ offer: this.sharedOffers, page: this.page });
	}
}
