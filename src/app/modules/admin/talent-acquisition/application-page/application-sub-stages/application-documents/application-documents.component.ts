import { formatDate } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { USER_TYPES } from '@shared/constants';
import { ApplicantDocument } from '@shared/models/applicant';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { FilesService } from '@shared/services/files.service';
import { downloadFile as downloadFileUsingUrl, downloadFileUsingBlob } from '@shared/utilities/download-file';
import { TalentAcquisitionService } from '../../../services/talent-acquisition.service';

@Component({
	selector: 'hyr-application-documents',
	templateUrl: './application-documents.component.html',
	styleUrls: ['./application-documents.component.scss'],
})
export class ApplicationDocumentsComponent implements OnInit {
	@Input() applicationId?: string;
	documents: ApplicantDocument[] = [];

	constructor(
		private talentAcquisitionService: TalentAcquisitionService,
		private filesService: FilesService,
		private currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {
		this.loadDocuments();
	}

	loadDocuments(): void {
		if (this.applicationId) {
			this.talentAcquisitionService
				.getApplicationDocuments(this.applicationId)
				.subscribe((data: ApplicantDocument[]) => {
					this.translateRoles(data);
					this.documents = data;
				});
		}
	}

	translateRoles(documents: ApplicantDocument[]): void {
		documents.forEach(document => {
			if (document.created_by.type === USER_TYPES.ADMIN) {
				const lang = this.currentUserService.getCurrentLanguage()?.toUpperCase() || 'EN';
				document.roles = document.created_by.roles
					.map(role => role.translations[lang]?.name || role.name)
					.join(',');
			} else {
				document.roles = document.created_by.type;
			}
		});
	}

	downloadFile(document: ApplicantDocument): void {
		this.filesService.getFile(document.file).subscribe(res => {
			downloadFileUsingBlob(document.file, res);
		});
	}

	downloadAllFiles(): void {
		const files = this.documents.map(document => 'files=' + document.file).join('&');
		downloadFileUsingUrl(apiPaths.files.getFiles + '?' + files, 'Documents.zip');
	}

	renderLabel(document: ApplicantDocument): string {
		return `<div class='fs-16'>
      ${document.name}
    </div>
	<div class='d-flex justify-content-between'>
    <div class='font-italic fs-10 text-truncate mr-2'>
      <span class='info-label'>Uploaded by:</span> ${document.created_by.name} (${document.roles})
    </div>
    <div class='font-italic fs-10 text-truncate'>
    <span class='info-label'>Date of upload:</span> ${formatDate(document.created_at, 'dd MMM, yyyy - HH:mma', 'en-US')}
    </div></div>`;
	}
}
