import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { ApplicationDetailService } from '../../../../admin/talent-acquisition/application-page/application-detail.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { TOAST_DEFAULT_DELAY } from '@shared/constants';
import { downloadFile } from '@shared/utilities/download-file';
import { FilesService } from '@shared/services/files.service';
import { Applicant, JobOffer } from '@shared/models/applicant';
import { SharedOffersModel } from '@shared/models/shared-offers.model';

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
	@ViewChild('rejectOfferModal') rejectOfferModal: any;
	sharedOffersList!: SharedOffersModel[];
	isOfferActionButtonShown = true;
	activeOffer: JobOffer | undefined;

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

	acceptOffer(): void {
		const modal = this.modalService.open(ModalComponent, { centered: true });
		modal.componentInstance.body = this.translateService.instant(
			`talent_acquisition.are_you_sure_you_want_to_accept_this_offer`,
		);
		modal.result
			.then(result => {
				if (result) {
					this.applicationDetailService
						.offerActionForSeeker({ status: 1, offerId: this.activeOffer?._id })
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
			})
			.catch(() => {})
			.finally();
	}

	showRejectOfferModal(): void {
		this.modalService.open(this.rejectOfferModal, { centered: true }).result.then(
			() => {},
			() => {},
		);
	}

	confirmReject($event: any): void {
		this.closeModal();

		this.applicationDetailService
			.offerActionForSeeker({
				status: 0,
				reason: $event,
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
}
