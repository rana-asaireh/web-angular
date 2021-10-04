import { Component, Input, OnInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { HiringOfferModel } from '@shared/models/hiring-offer.model';
import { ApplicationDetailService } from '../../../../../application-detail.service';
import { downloadFile } from '@shared/utilities/download-file';
import { FilesService } from '@shared/services/files.service';
import { TranslateService } from '@ngx-translate/core';

@Component({
	selector: 'hyr-offers-list-history',
	templateUrl: './offers-list-history.component.html',
	styleUrls: ['./offers-list-history.component.scss'],
})
export class OffersListHistoryComponent implements OnInit {
	@Input() applicationId!: string;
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
				.getApplicationOffersHistory(this.applicationId, false)
				.subscribe((data: HiringOfferModel[]) => {
					this.offersList = data;
				});
		}
	}

	previewOffer(fileName: any): void {
		if (fileName && fileName.offer_file) {
			this.filesService.getFile(fileName.offer_file).subscribe(res => {
				downloadFile(fileName.offer_file, res);
			});
		}
	}

	closeModal(): void {
		this.modalService.dismissAll();
	}
}
