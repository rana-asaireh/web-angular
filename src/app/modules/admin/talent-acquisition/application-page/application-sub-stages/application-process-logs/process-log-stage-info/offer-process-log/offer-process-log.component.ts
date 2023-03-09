import { Component, Input } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { apiPaths } from '@shared/api-paths';
import { ProcessLog } from '@shared/models/process-logs.model';
import { downloadFile } from '@shared/utilities/download-file';
import { OffersListHistoryComponent } from '../../../application-hiring-process/offer-action-form/candidate-offer-letters-list/offers-list-history/offers-list-history.component';

@Component({
	selector: 'hyr-offer-process-log',
	templateUrl: './offer-process-log.component.html',
	styleUrls: ['./offer-process-log.component.scss'],
})
export class OfferProcessLogComponent {
	@Input() processLog!: ProcessLog;

	constructor(private modalService: NgbModal) {}

	previewFile(fileKey: string): void {
		downloadFile(apiPaths.files.getFile.replace('{file_key}', fileKey));
	}

	showOffersHistoryModal(): void {
		const modal = this.modalService.open(OffersListHistoryComponent, { centered: true });
		modal.componentInstance.withRoutingDoc = this.processLog.stage?.with_routing_doc;
		modal.componentInstance.applicationId = this.processLog.job_application;
		modal.componentInstance.currentStageId = this.processLog.stage._id;
		modal.componentInstance.withDeleted = true;
		modal.result.then(
			() => {},
			() => {},
		);
	}
}
