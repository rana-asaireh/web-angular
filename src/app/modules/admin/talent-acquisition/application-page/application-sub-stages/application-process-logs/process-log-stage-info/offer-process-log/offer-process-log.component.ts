import { Component, Input, OnInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { apiPaths } from '@shared/api-paths';
import { HireOfferModel } from '@shared/models/hiring-offer.model';
import { ProcessLog } from '@shared/models/process-logs.model';
import { downloadFile } from '@shared/utilities/download-file';
import { OffersListHistoryComponent } from '../../../application-hiring-process/offer-action-form/candidate-offer-letters-list/offers-list-history/offers-list-history.component';

@Component({
	selector: 'hyr-offer-process-log',
	templateUrl: './offer-process-log.component.html',
	styleUrls: ['./offer-process-log.component.scss'],
})
export class OfferProcessLogComponent implements OnInit {
	@Input() processLog!: ProcessLog;
	activeOffer?: HireOfferModel;
	offerHistory?: HireOfferModel[];
	constructor(private modalService: NgbModal) {}

	ngOnInit(): void {
		if (this.processLog?.offers?.length) {
			this.activeOffer = this.processLog.offers[0];
			if (this.processLog.offers.length > 1) {
				this.offerHistory = this.processLog.offers;
			}
		}
	}

	previewFile(fileKey: string): void {
		downloadFile(apiPaths.files.getFile.replace('{file_key}', fileKey));
	}

	showOffersHistoryModal(): void {
		const modal = this.modalService.open(OffersListHistoryComponent, { centered: true });
		modal.componentInstance.offersList = this.offerHistory;
		modal.componentInstance.withRoutingDoc = this.processLog.stage?.with_routing_doc;
		modal.result.then(
			() => {},
			() => {},
		);
	}
}
