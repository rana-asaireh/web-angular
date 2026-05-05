import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { ApplicantDocument } from '@shared/models/applicant';
import { TalentAcquisitionService } from '../../../services/talent-acquisition.service';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { ApplicationDetailService } from '../../application-detail.service';
import { DOCUMENT_TYPE } from '@shared/constants/offer-letter';
import { FilesService } from '@shared/services/files.service';

@Component({
	selector: 'hyr-course-application-documents-modal',
	templateUrl: './course-application-documents.component.html',
	styleUrls: ['./course-application-documents.component.scss'],
})
export class CourseApplicationDocumentsModalComponent implements OnInit {
	@Input() applicationId = '';
	@Output() documentUpdated: EventEmitter<any> = new EventEmitter();
	@Output() closeButtonClicked = new EventEmitter();
	documents: ApplicantDocument[] = [];
	isLoading = false;
	schema: ModalWrapper = {
		title: 'talent_acquisition.view_documents',
		isSubmitButtonShown: false,
		withPadding: false,
		scrollable: false,
	};
	documentsType = '';
	isDownloadingApplicationDocuments = false;
	documentsTabs: { label: string; type: string }[] = [];

	constructor(
		private talentAcquisitionService: TalentAcquisitionService,
		private applicationDetailService: ApplicationDetailService,
		private filesService: FilesService,
	) {}

	ngOnInit(): void {
		this.generateDocumentsTabs();

		if (this.applicationId) {
			this.loadDocuments();
		}
	}

	generateDocumentsTabs(): void {
		this.documentsType = DOCUMENT_TYPE.OTHER_ITEM;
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
					this.documents = [];
				},
			);
	}

	downloadAllFiles(): void {
		this.isDownloadingApplicationDocuments = true;
		this.talentAcquisitionService.downloadApplicationDocuments({ applicationId: this.applicationId }).subscribe(
			({ file_key }: { file_key: string }) => {
				this.filesService.downloadFile({ fileKey: encodeURIComponent(file_key) });
				this.isDownloadingApplicationDocuments = false;
			},
			() => {
				this.isDownloadingApplicationDocuments = false;
			},
		);
	}
}
