import { Component, Input, OnInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { HiringOfferModel } from '@shared/models/hiring-offer.model';
import { ApplicationDetailService } from '../../../../../application-detail.service';
import { FilesService } from '@shared/services/files.service';
import { TranslateService } from '@ngx-translate/core';
import { downloadFileUsingBlob } from '@shared/utilities/download-file';

@Component({
	selector: 'hyr-offers-list-history',
	templateUrl: './offers-list-history.component.html',
	styleUrls: ['./offers-list-history.component.scss'],
})
export class OffersListHistoryComponent implements OnInit {
	@Input() applicationId!: string;
	@Input() currentStageId = '';
	@Input() withRoutingDoc = false;
	offersList!: HiringOfferModel[];

	constructor(
		public modalService: NgbModal,
		private applicationDetailService: ApplicationDetailService,
		private filesService: FilesService,
		public translateService: TranslateService,
	) {}

	ngOnInit(): void {
		this.getOffersList();
	}

	getOffersList(): void {
		if (this.applicationId) {
			this.applicationDetailService
				.getApplicationOffersHistory(this.applicationId, this.currentStageId, false)
				.subscribe((data: HiringOfferModel[]) => {
					this.offersList = data;
				});
		}
	}

	previewOffer(fileName: any): void {
		if (fileName && fileName.offer_file) {
			this.filesService.getFile(fileName.offer_file).subscribe(res => {
				downloadFileUsingBlob(fileName.offer_file, res);
			});
		}
	}

	previewRoutingDoc(fileName: any): void {
		if (fileName && fileName.routing_doc_file) {
			this.filesService.getFile(fileName.routing_doc_file).subscribe(res => {
				downloadFileUsingBlob(fileName.routing_doc_file, res);
			});
		}
	}

	closeModal(): void {
		this.modalService.dismissAll();
	}
}
