import { Component, OnInit, ViewChild } from '@angular/core';
import { ApplicationDetailService } from '../../../../application-detail.service';
import { getPaginationInitials, TOAST_DEFAULT_DELAY } from '@shared/constants';
import { TranslateService } from '@ngx-translate/core';
import { ToastService } from '@shared/services/toast/toast.service';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { FilesService } from '@shared/services/files.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { SharedOffersModels } from '@shared/models/shared-offers.model';
import { Pagination } from '@shared/models/pagination.model';
import { downloadFileUsingBlob } from '@shared/utilities/download-file';
import { AcceptOfferModalComponent } from '@shared/components/accept-offer-modal/accept-offer-modal.component';

@Component({
	selector: 'hyr-shared-offer-actions-list',
	templateUrl: './shared-offer-actions-list.component.html',
	styleUrls: ['./shared-offer-actions-list.component.scss'],
})
export class SharedOfferActionsListComponent implements OnInit {
	@ViewChild('reasonModal') reasonModal: any;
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

	constructor(
		private applicationDetailService: ApplicationDetailService,
		private toastService: ToastService,
		public modalService: NgbModal,
		public translateService: TranslateService,
		private filesService: FilesService,
		private userService: CurrentUserService,
	) {}

	ngOnInit(): void {
		this.getSharedOffersList();
		this.currentUserId = this.userService.getUserData().user._id;
		this.isSuperAdmin = this.userService.isSuperAdmin();
	}

	getSharedOffersList(page: number = 1): void {
		this.applicationDetailService.sharedOffersList({ page }).subscribe((data: SharedOffersModels) => {
			this.setPagination(data.page, data.totalDocs, data.limit);
			this.sharedOffersList = data;
		});
	}

	previewOffer(fileName: string): void {
		this.filesService.getFile(fileName).subscribe(res => {
			downloadFileUsingBlob(fileName, res);
		});
	}

	acceptOffer(offerId: string, reason: string): void {
		this.applicationDetailService
			.offerActionForApprovers({ status: 1, offerId, ...(reason && { reason }) }) // send the reason if it exists
			.subscribe(() => {
				this.getSharedOffersList();
				this.toastService.show(
					this.translateService.instant('talent_acquisition.offer_approved_successfully'),
					{
						classname: 'bg-success text-light',
						delay: TOAST_DEFAULT_DELAY,
					},
				);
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

	openAcceptOfferModal(id: string): void {
		console.log(id);
		this.applicationDetailService.isSignatureRequired(id).subscribe(data => {
			console.log(data);
		});
		const modal = this.modalService.open(AcceptOfferModalComponent, { centered: true });

		modal.componentInstance.isJoiningDateShows = false;
		modal.result.then(
			result => {
				if (result) {
					console.log(result);
				}
			},
			() => {},
		);
	}

	modalConfirmed(event: any): void {
		this.closeModal();
		if (this.modalConfigInput.labels.modalTitle === 'talent_acquisition.approve_offer') {
			// accept
			this.acceptOffer(this.offerIdToBeAcceptedOrRejected, event);
		} else {
			// reject
			this.rejectOffer(this.offerIdToBeAcceptedOrRejected, event);
		}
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
}
