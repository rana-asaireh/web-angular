import { Component, Input, OnInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { HiringOfferModel } from '@shared/models/hiring-offer.model';
import { ApplicationDetailService } from '../../../../../application-detail.service';
import { TranslateService } from '@ngx-translate/core';
import { downloadFile } from '@shared/utilities/download-file';
import { apiPaths } from '@shared/api-paths';

@Component({
	selector: 'hyr-offers-list-history',
	templateUrl: './offers-list-history.component.html',
	styleUrls: ['./offers-list-history.component.scss'],
})
export class OffersListHistoryComponent implements OnInit {
	@Input() applicationId!: string;
	@Input() currentStageId = '';
	offersList!: HiringOfferModel[];

	constructor(
		public modalService: NgbModal,
		private applicationDetailService: ApplicationDetailService,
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
			downloadFile(apiPaths.files.getFile.replace('{file_key}', fileName.offer_file), fileName.offer_file);
		}
	}

	closeModal(): void {
		this.modalService.dismissAll();
	}
}
