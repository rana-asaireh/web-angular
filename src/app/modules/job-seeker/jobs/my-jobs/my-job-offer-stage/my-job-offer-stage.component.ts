import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { ApplicationDetailService } from '../../../../admin/talent-acquisition/application-page/application-detail.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { TOAST_DEFAULT_DELAY } from '@shared/constants';
import { downloadFile } from '@shared/utilities/download-file';
import { FilesService } from '@shared/services/files.service';
import { Applicant, JobOffer } from '@shared/models/applicant';
import { SharedOffersModel } from '@shared/models/shared-offers.model';
// import { ApproveOfferModalComponent } from '../../../../admin/talent-acquisition/application-page/application-sub-stages/application-hiring-process/offer-action-form/shared-offer-actions-list/approve-offer-modal/approve-offer-modal.component';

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
		private translateService: TranslateService,
		private filesService: FilesService,
	) {}

	@Input() jobItem!: Applicant;
	@ViewChild('reasonModal') reasonModal: any;
	sharedOffersList!: SharedOffersModel[];
	isOfferActionButtonShown = true;
	activeOffer: JobOffer | undefined;
	acceptOfferModalReference: NgbModalRef | null = null;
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

	ngOnInit(): void {
		if (this.jobItem.job_offers) {
			this.activeOffer = this.jobItem.job_offers.find((offer: JobOffer) => {
				return offer.active_offer;
			});
		}
	}

	previewOffer(): void {
		if (this.activeOffer && this.activeOffer.offer_file) {
			this.filesService.getFile(this.activeOffer.offer_file).subscribe(res => {
				if (this.activeOffer) {
					downloadFile(this.activeOffer.offer_file, res);
				}
			});
		}
	}

	acceptOffer(reason: string): void {
		this.applicationDetailService
			.offerActionForSeeker({ status: 1, offerId: this.activeOffer?._id, reason })
			.subscribe(() => {
				this.isOfferActionButtonShown = false;
				this.toastService.show(
					this.translateService.instant('talent_acquisition.offer_approved_successfully'),
					{
						classname: 'bg-success text-light',
						delay: TOAST_DEFAULT_DELAY,
					},
				);
			});
	}

	// showRejectOfferModal(): void {
	// 	this.modalService.open(this.rejectOfferModal, { centered: true }).result.then(
	// 		() => {},
	// 		() => {},
	// 	);
	// }

	rejectOffer(reason: any): void {
		this.applicationDetailService
			.offerActionForSeeker({
				status: 0,
				reason,
				offerId: this.activeOffer?._id,
			})
			.subscribe(() => {
				this.isOfferActionButtonShown = false;
				this.toastService.show(
					this.translateService.instant('talent_acquisition.offer_rejected_successfully'),
					{
						classname: 'bg-success text-light',
						delay: TOAST_DEFAULT_DELAY,
					},
				);
			});
	}

	closeModal(): void {
		this.modalService.dismissAll();
	}

	openAcceptRejectModal(accept: boolean): void {
		if (accept) {
			this.modalConfigInput.labels.modalTitle = 'talent_acquisition.approve_offer';
			this.modalConfigInput.labels.textAreaLabel = 'talent_acquisition.approve_reason';
			this.modalConfigInput.labels.confirmButtonLabel = 'talent_acquisition.approve';
		} else {
			this.modalConfigInput.labels.modalTitle = 'talent_acquisition.reject_offer';
			this.modalConfigInput.labels.textAreaLabel = 'talent_acquisition.reject_reason';
			this.modalConfigInput.labels.confirmButtonLabel = 'talent_acquisition.reject';
		}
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
			this.acceptOffer(event);
		} else {
			// reject
			this.rejectOffer(event);
		}
	}
}
