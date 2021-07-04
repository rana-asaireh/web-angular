import { Component, OnInit, ViewChild } from '@angular/core';
import { ApplicationDetailService } from '../../../../application-detail.service';
import { TOAST_DEFAULT_DELAY } from '@shared/constants';
import { TranslateService } from '@ngx-translate/core';
import { ToastService } from '@shared/services/toast/toast.service';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { downloadFile } from '@shared/utilities/download-file';
import { FilesService } from '@shared/services/files.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { SharedOffersModel } from '@shared/models/shared-offers.model';

@Component({
	selector: 'hyr-shared-offer-actions-list',
	templateUrl: './shared-offer-actions-list.component.html',
	styleUrls: ['./shared-offer-actions-list.component.scss'],
})
export class SharedOfferActionsListComponent implements OnInit {
	constructor(
		private applicationDetailService: ApplicationDetailService,
		private toastService: ToastService,
		public modalService: NgbModal,
		private translateService: TranslateService,
		private filesService: FilesService,
		private userService: CurrentUserService,
	) {}

	@ViewChild('reasonModal') reasonModal: any;
	sharedOffersList!: SharedOffersModel[];
	offerToBeRejected = '';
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

	ngOnInit(): void {
		this.getSharedOffersList();
		this.currentUserId = this.userService.getUserData().user._id;
	}

	getSharedOffersList(): void {
		this.applicationDetailService.sharedOffersList().subscribe((data: SharedOffersModel[]) => {
			this.sharedOffersList = data;
		});
	}

	previewOffer(fileName: string): void {
		this.filesService.getFile(fileName).subscribe(res => {
			downloadFile(fileName, res);
		});
	}

	acceptOffer(offerId: string, reason: string): void {
		this.applicationDetailService.offerActionForApprovers({ status: 1, offerId, reason }).subscribe(() => {
			this.getSharedOffersList();
			this.toastService.show(this.translateService.instant('talent_acquisition.offer_approved_successfully'), {
				classname: 'bg-success text-light',
				delay: TOAST_DEFAULT_DELAY,
			});
		});
	}

	openAcceptRejectModal(accept: boolean, offerId: string): void {
		if (accept) {
			this.modalConfigInput.labels.modalTitle = 'talent_acquisition.approve_offer';
			this.modalConfigInput.labels.textAreaLabel = 'talent_acquisition.approve_reason';
			this.modalConfigInput.labels.confirmButtonLabel = 'talent_acquisition.approve';
		} else {
			this.modalConfigInput.labels.modalTitle = 'talent_acquisition.reject_offer';
			this.modalConfigInput.labels.textAreaLabel = 'talent_acquisition.reject_reason';
			this.modalConfigInput.labels.confirmButtonLabel = 'talent_acquisition.reject';
		}
		this.offerIdToBeAcceptedOrRejected = offerId;
		const modalReference = this.modalService.open(this.reasonModal);
		modalReference.result.then(
			() => {},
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
}
