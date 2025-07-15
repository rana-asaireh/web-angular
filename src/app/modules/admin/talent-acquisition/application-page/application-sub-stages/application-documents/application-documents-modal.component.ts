import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { ApplicantDocument } from '@shared/models/applicant';
import { downloadFile } from '@shared/utilities/download-file';
import { TalentAcquisitionService } from '../../../services/talent-acquisition.service';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { ApplicationDetailService } from '../../application-detail.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { USER_TYPES } from '@shared/constants/users';
import { DOCUMENT_TYPE } from '@shared/constants/offer-letter';

@Component({
	selector: 'hyr-application-documents-modal',
	templateUrl: './application-documents-modal.component.html',
	styleUrls: ['./application-documents-modal.component.scss'],
})
export class ApplicationDocumentsModalComponent implements OnInit {
	@Input() applicationId = '';
	@Output() documentUpdated: EventEmitter<any> = new EventEmitter();
	@Output() closeButtonClicked = new EventEmitter();
	token = '';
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
		private currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {
		this.generateDocumentsTabs();

		this.token = this.currentUserService?.getUserData()?.token;

		if (this.applicationId) {
			this.loadDocuments();
		}
	}

	generateDocumentsTabs(): void {
		const isShowRoutingDocTab = this.currentUserService.getUserType() !== USER_TYPES.JOB_SEEKER;
		this.documentsType = isShowRoutingDocTab ? DOCUMENT_TYPE.ROUTING_DOC : DOCUMENT_TYPE.OFFER_LETTER;
		this.documentsTabs = [
			...(isShowRoutingDocTab
				? [{ label: 'talent_acquisition.routing_doc', type: DOCUMENT_TYPE.ROUTING_DOC }]
				: []),
			{ label: 'talent_acquisition.offer_letter', type: DOCUMENT_TYPE.OFFER_LETTER },
			{ label: 'talent_acquisition.other_item', type: DOCUMENT_TYPE.OTHER_ITEM },
		];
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
				downloadFile(
					`${apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(file_key))}&token=${this.token}`,
				);
				this.isDownloadingApplicationDocuments = false;
			},
			() => {
				this.isDownloadingApplicationDocuments = false;
			},
		);
	}
}
