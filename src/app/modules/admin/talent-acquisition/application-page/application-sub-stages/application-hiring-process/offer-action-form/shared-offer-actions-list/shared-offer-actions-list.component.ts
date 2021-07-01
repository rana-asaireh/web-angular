import { Component, OnInit, ViewChild } from '@angular/core';
import { ApplicationDetailService } from '../../../../application-detail.service';
import { getPaginationInitials, TOAST_DEFAULT_DELAY } from '@shared/constants';
import { TranslateService } from '@ngx-translate/core';
import { ToastService } from '@shared/services/toast/toast.service';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { downloadFile } from '@shared/utilities/download-file';
import { FilesService } from '@shared/services/files.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { SharedOffersModels } from '@shared/models/shared-offers.model';
import { ApproveOfferModalComponent } from './approve-offer-modal/approve-offer-modal.component';
import { Pagination } from '@shared/models/pagination.model';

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

	@ViewChild('rejectOfferModal') rejectOfferModal: any;
	sharedOffersList: SharedOffersModels = {
		docs: [],
		hasNextPage: false,
		hasPrevPage: false,
		limit: 0,
		nextPage: undefined,
		page: 0,
		pagingCounter: 0,
		prevPage: undefined,
		totalDocs: 0,
		totalPages: 0,
	};
	offerToBeRejected = '';
	currentUserId = '';
	acceptOfferModalReference: NgbModalRef | null = null;
	pagination: Pagination = getPaginationInitials();

	ngOnInit(): void {
		this.getSharedOffersList();
		this.currentUserId = this.userService.getUserData().user._id;
	}

	getSharedOffersList(page: number = 1): void {
		this.applicationDetailService.sharedOffersList({ page }).subscribe((data: SharedOffersModels) => {
			this.setPagination(data.page, data.totalDocs, data.limit);
			this.sharedOffersList = data;
		});
	}

	previewOffer(fileName: string): void {
		this.filesService.getFile(fileName).subscribe(res => {
			downloadFile(fileName, res);
		});
	}

	acceptOffer(offerId: string): void {
		this.acceptOfferModalReference = this.modalService.open(ApproveOfferModalComponent, { centered: true });

		this.acceptOfferModalReference.result
			.then((data: any) => {
				this.applicationDetailService
					.offerActionForApprovers({ status: 1, offerId, reason: data })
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
			})
			.catch(() => {});
	}

	showRejectOfferModal(offerId: string): void {
		this.offerToBeRejected = offerId;
		this.modalService.open(this.rejectOfferModal, { centered: true }).result.then(
			() => {},
			() => {},
		);
	}

	confirmReject($event: any): void {
		this.closeModal();

		this.applicationDetailService
			.offerActionForApprovers({
				status: 0,
				reason: $event,
				offerId: this.offerToBeRejected,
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
