import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { TalentAcquisitionService } from '../../../services/talent-acquisition.service';
import { ApplicantDocument } from '@shared/models/applicant';
import { apiPaths } from '@shared/api-paths';
import { downloadFile as downloadFileUsingUrl } from '@shared/utilities/download-file';
import { ApplicationDetailService } from '../../application-detail.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ADMIN_ROLES } from '@shared/constants/roles';

@Component({
	selector: 'hyr-application-documents-list-details',
	templateUrl: './application-documents-list-details.component.html',
	styleUrls: ['./application-documents-list-details.component.scss'],
})
export class ApplicationDocumentsListDetailsComponent implements OnInit {
	@Input() applicationId = '';
	@Output() documentUpdated: EventEmitter<any> = new EventEmitter();

	documents: ApplicantDocument[] = [];
	isLoading = false;
	isUploadDocumentAllowed = false;

	constructor(
		public talentAcquisitionService: TalentAcquisitionService,
		private applicationDetailService: ApplicationDetailService,
		private currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {
		this.isUploadDocumentAllowed = this.currentUserService.hasPermission(
			ADMIN_ROLES.JOB_APPLICATION_UPLOAD_CANDIDATE_DOCUMENTS,
		);
		if (this.applicationId) {
			this.loadDocuments();
		}
	}

	loadDocuments(): void {
		this.isLoading = true;
		this.talentAcquisitionService.getApplicationDocuments({ applicationId: this.applicationId }).subscribe(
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

	openUploadDocumentModal(): void {
		this.talentAcquisitionService.openUploadDocumentModal({
			applicationId: this.applicationId,
			isSubmitted: () => {
				this.loadDocuments();
			},
		});
	}

	openDeleteDocumentModal({ documentId }: { documentId: string }): void {
		this.talentAcquisitionService.openDeleteDocumentModal({
			applicationId: this.applicationId,
			documentId,
			isSubmitted: () => {
				this.loadDocuments();
			},
		});
	}
}
