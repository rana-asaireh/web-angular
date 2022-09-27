import { Component, OnInit, ViewChild } from '@angular/core';
import { ApplicationDetailService } from '../../../../application-detail.service';
import { TranslateService } from '@ngx-translate/core';
import { ToastService } from '@shared/services/toast/toast.service';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { SharedOffersModel, SharedOffersModels } from '@shared/models/shared-offers.model';
import { Pagination } from '@shared/models/pagination.model';
import { AcceptOfferModalComponent } from '@shared/components/accept-offer-modal/accept-offer-modal.component';
import { apiPaths } from '@shared/api-paths';
import { downloadFile } from '@shared/utilities/download-file';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { getPaginationInitials, TOAST_DEFAULT_DELAY } from '@shared/constants/general';

@Component({
	selector: 'hyr-shared-offer-actions-list',
	templateUrl: './shared-offer-actions-list.component.html',
	styleUrls: ['./shared-offer-actions-list.component.scss'],
})
export class SharedOfferActionsListComponent implements OnInit {
	@ViewChild('reasonModal') reasonModal: any;
	websiteSettings: WebsiteSettings | undefined;
	sharedOffersList!: SharedOffersModels;
	currentUserId = '';
	acceptOfferModalReference: NgbModalRef | null = null;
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
	offerIdToBeAcceptedOrRejected = '';
	pagination: Pagination = getPaginationInitials();
	isSuperAdmin = false;
	isApproveReasonRequired = false;
	canAcceptRejectOffer: boolean[] = [];
	constructor(
		private applicationDetailService: ApplicationDetailService,
		private toastService: ToastService,
		public modalService: NgbModal,
		public translateService: TranslateService,
		private userService: CurrentUserService,
		private websiteSettingsService: WebsiteSettingsService,
	) {}

	ngOnInit(): void {
		this.getWebsiteSettings();
		this.getSharedOffersList();
		this.currentUserId = this.userService.getUserData().user._id;
		this.isSuperAdmin = this.userService.isSuperAdmin();
	}

	checkIfReasonRequired(): void {
		if (this.websiteSettings) {
			this.isApproveReasonRequired = this.websiteSettings.acceptance_reason_required;
		}
	}

	getWebsiteSettings(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe(data => {
			this.websiteSettings = data;
			this.checkIfReasonRequired();
		});
	}

	getSharedOffersList(page: number = 1): void {
		this.applicationDetailService.sharedOffersList({ page }).subscribe((data: SharedOffersModels) => {
			this.setPagination(data.page, data.totalDocs, data.limit);
			this.sharedOffersList = data;
			this.canAcceptRejectOffer = this.canAcceptOrRejectOffer(this.sharedOffersList);
		});
	}

	previewOffer(fileName: string): void {
		downloadFile(apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(fileName)), fileName);
	}

	acceptOffer(
		offerId: string,
		approveData: { pad_signature?: string; signature_image: string; reason?: string },
	): void {
		if (!this.isApproveReasonRequired && !approveData.reason) {
			// if the reason is not required & empty, we should not send the reason to the server so the server does not apply validation to it
			delete approveData.reason;
		}
		this.applicationDetailService.offerActionForApprovers({ status: 1, offerId, ...approveData }).subscribe(() => {
			this.getSharedOffersList();
			this.toastService.show(this.translateService.instant('talent_acquisition.offer_approved_successfully'), {
				classname: 'bg-success text-light',
				delay: TOAST_DEFAULT_DELAY,
			});
		});
	}

	openRejectModal(offerId: string): void {
		this.modalConfigInput.labels.textAreaLabel = 'talent_acquisition.reject_reason';
		this.modalConfigInput.labels.confirmButtonLabel = 'talent_acquisition.reject';
		this.modalConfigInput.validation.required = true;
		this.offerIdToBeAcceptedOrRejected = offerId;
		const modalReference = this.modalService.open(this.reasonModal);
		modalReference.result.then(
			() => {},
			() => {},
		);
	}

	openAcceptOfferModal(offerId: string): void {
		this.applicationDetailService
			.requiredApproveOfferFields({ offerId, query: 'signature=true' })
			.subscribe(data => {
				const modal = this.modalService.open(AcceptOfferModalComponent, { centered: true });
				modal.componentInstance.isSignatureRequired = data.signature;
				modal.componentInstance.isApproveReasonRequired = this.isApproveReasonRequired;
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

	modalConfirmed(event: any): void {
		this.closeModal();
		this.rejectOffer(this.offerIdToBeAcceptedOrRejected, event);
	}

	rejectOffer(offerId: string, reason: string): void {
		this.applicationDetailService
			.offerActionForApprovers({
				status: 0,
				reason,
				offerId,
			})
			.subscribe(() => {
				this.getSharedOffersList();
				this.toastService.show(
					this.translateService.instant('talent_acquisition.offer_rejected_successfully'),
					{
						classname: 'bg-success text-light',
						delay: TOAST_DEFAULT_DELAY,
					},
				);

				this.getSharedOffersList();
			});
	}

	closeModal(): void {
		this.modalService.dismissAll();
	}

	setPagination(page: number = 1, collectionSize: number = 0, pageSize: number = 0): void {
		if (this.pagination) {
			this.pagination.page = page;
			this.pagination.collectionSize = collectionSize;
			this.pagination.pageSize = pageSize;
		}
	}

	changePage(event: any): void {
		this.setPagination(event, this.pagination.collectionSize, this.pagination.pageSize);
		this.getSharedOffersList(this.pagination.page);
	}

	canAcceptOrRejectOffer(sharedOffersList: SharedOffersModels): boolean[] {
		const canAcceptRejectOffer: boolean[] = [];
		sharedOffersList?.docs.forEach((offer: SharedOffersModel) => {
			if (offer?.current_approver) {
				offer?.current_approver.includes(this.currentUserId)
					? canAcceptRejectOffer.push(true)
					: canAcceptRejectOffer.push(false);
			} else {
				canAcceptRejectOffer.push(false);
			}
		});

		return canAcceptRejectOffer;
	}
}
