import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { ApplicantDocument } from '@shared/models/applicant';
import { downloadFile as downloadFileUsingUrl } from '@shared/utilities/download-file';
import { TalentAcquisitionService } from '../../../services/talent-acquisition.service';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { ApplicationDetailService } from '../../application-detail.service';

@Component({
	selector: 'hyr-application-documents',
	templateUrl: './application-documents.component.html',
	styleUrls: ['./application-documents.component.scss'],
})
export class ApplicationDocumentsComponent implements OnInit {
	@Input() applicationId = '';
	@Output() documentUpdated: EventEmitter<any> = new EventEmitter();
	@Output() closeButtonClicked = new EventEmitter();
	documents: ApplicantDocument[] = [];
	isLoading = false;
	schema: ModalWrapper = {
		title: 'talent_acquisition.view_documents',
		isSubmitButtonShown: false,
		withPadding: false,
	};
	documentsType = 'routing_doc';

	constructor(
		private talentAcquisitionService: TalentAcquisitionService,
		private applicationDetailService: ApplicationDetailService,
	) {}

	ngOnInit(): void {
		if (this.applicationId) {
			this.loadDocuments();
		}
	}

	loadDocuments(): void {
		this.isLoading = true;
		this.talentAcquisitionService
			.getApplicationDocuments({ applicationId: this.applicationId, type: this.documentsType })
			.subscribe(
				(data: ApplicantDocument[]) => {
					this.isLoading = false;
					this.documents = this.applicationDetailService.translateRoles(data);
					this.documentUpdated.emit({ count: data.length, type: 'updateCounterFromDataBase' });
				},
				() => {
					this.isLoading = false;
				},
			);
	}

	downloadAllFiles(): void {
		const files = this.documents.map(document => 'files=' + encodeURIComponent(document.file)).join('&');
		downloadFileUsingUrl(apiPaths.files.getFiles + '?' + files, 'Documents.zip');
	}
}
