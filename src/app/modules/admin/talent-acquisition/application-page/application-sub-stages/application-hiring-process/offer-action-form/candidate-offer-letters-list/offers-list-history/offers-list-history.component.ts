import { Component, Input, OnInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { HiringOfferModel } from '@shared/models/hiring-offer.model';
import { ApplicationDetailService } from '../../../../../application-detail.service';
import { TranslateService } from '@ngx-translate/core';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { FilesService } from '@shared/services/files.service';

@Component({
	selector: 'hyr-offers-list-history',
	templateUrl: './offers-list-history.component.html',
	styleUrls: ['./offers-list-history.component.scss'],
})
export class OffersListHistoryComponent implements OnInit {
	@Input() applicationId!: string;
	@Input() currentStageId = '';
	@Input() withRoutingDoc = false;
	@Input() withDeleted = false;
	@Input() offersList!: HiringOfferModel[];
	@Input() stageName = '';

	modalSchema!: ModalWrapper;

	constructor(
		public modalService: NgbModal,
		private applicationDetailService: ApplicationDetailService,
		public translateService: TranslateService,
		private filesService: FilesService,
	) {}

	ngOnInit(): void {
		if (!this.offersList?.length) {
			this.getOffersList();
		}

		this.modalSchema = {
			title: this.translateService.instant('talent_acquisition.stage_name_offers_history_list', {
				stageName: this.stageName,
			}),
			isSubmitButtonShown: false,
			isHeaderWithBorder: true,
		};
	}

	getOffersList(): void {
		if (this.applicationId) {
			this.applicationDetailService
				.getApplicationOffersHistory(
					this.applicationId,
					this.currentStageId,
					false,
					this.withDeleted,
					'created_at:desc',
				)
				.subscribe((data: HiringOfferModel[]) => {
					this.offersList = data;
				});
		}
	}

	previewOffer(fileName: any): void {
		if (fileName && fileName.offer_file) {
			this.filesService.downloadFile({ fileKey: encodeURIComponent(fileName.offer_file) });
		}
	}

	previewRoutingDoc(fileName: any): void {
		if (fileName && fileName.routing_doc_file) {
			this.filesService.downloadFile({ fileKey: encodeURIComponent(fileName.routing_doc_file) });
		}
	}

	closeModal(): void {
		this.modalService.dismissAll();
	}
}
