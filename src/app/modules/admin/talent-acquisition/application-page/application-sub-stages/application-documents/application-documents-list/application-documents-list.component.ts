import { Component, Input } from '@angular/core';
import { ApplicantDocument } from '@shared/models/applicant';
import { formatDate } from '@angular/common';
import { apiPaths } from '@shared/api-paths';
import { downloadFile as downloadFileUsingUrl } from '@shared/utilities/download-file';

@Component({
	selector: 'hyr-application-documents-list',
	templateUrl: './application-documents-list.component.html',
	styleUrls: ['./application-documents-list.component.scss'],
})
export class ApplicationDocumentsListComponent {
	@Input() documents: ApplicantDocument[] = [];
	formatDate = formatDate;

	downloadFile(document: ApplicantDocument): void {
		downloadFileUsingUrl(
			apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(document.file)),
			document.file,
		);
	}
}
