import { Component, Input, OnInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { apiPaths } from '@shared/api-paths';
import { HireOfferModel } from '@shared/models/hiring-offer.model';
import { ProcessLog } from '@shared/models/process-logs.model';
import { downloadFile } from '@shared/utilities/download-file';
import { OffersListHistoryComponent } from '../../../application-hiring-process/offer-action-form/candidate-offer-letters-list/offers-list-history/offers-list-history.component';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { TranslateService } from '@ngx-translate/core';
import { ApplicationDetailService } from '../../../../application-detail.service';

@Component({
	selector: 'hyr-offer-process-log',
	templateUrl: './offer-process-log.component.html',
	styleUrls: ['./offer-process-log.component.scss'],
})
export class OfferProcessLogComponent implements OnInit {
	@Input() processLog!: ProcessLog;
	@Input() jobPost!: JobPostGETModel;
	@Input() last = false;
	@Input() isProcessLogCollapsed = false;
	activeOffer?: HireOfferModel;
	offerHistory?: HireOfferModel[];
	stageName = '';

	constructor(
		private modalService: NgbModal,
		public currentUserService: CurrentUserService,
		private translateService: TranslateService,
		private applicationDetailService: ApplicationDetailService,
	) {}

	ngOnInit(): void {
		if (this.processLog?.offers?.length) {
			this.activeOffer = this.processLog.offers[0];
			if (this.processLog.offers.length > 1) {
				this.offerHistory = this.processLog.offers;
			}

			this.stageName = this.activeOffer?.stage
				? this.applicationDetailService.getCurrentStageName(this.jobPost?.stages_clone, this.activeOffer?.stage)
				: this.translateService.instant('job_seeker.offer');
		}
	}

	previewFile(fileKey: string): void {
		downloadFile(apiPaths.files.getFile.replace('{file_key}', fileKey));
	}

	showOffersHistoryModal(): void {
		const modal = this.modalService.open(OffersListHistoryComponent, { centered: true, size: 'lg' });
		modal.componentInstance.offersList = this.offerHistory;
		modal.componentInstance.withRoutingDoc = this.processLog.stage?.with_routing_doc;
		modal.result.then(
			() => {},
			() => {},
		);
	}
}
