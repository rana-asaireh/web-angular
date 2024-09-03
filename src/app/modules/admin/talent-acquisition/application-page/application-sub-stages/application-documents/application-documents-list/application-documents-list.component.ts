import { Component, Input } from '@angular/core';
import { ApplicantDocument } from '@shared/models/applicant';
import { apiPaths } from '@shared/api-paths';
import { downloadFile as downloadFileUsingUrl } from '@shared/utilities/download-file';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { USER_TYPES } from '@shared/constants/users';

@Component({
	selector: 'hyr-application-documents-list',
	templateUrl: './application-documents-list.component.html',
	styleUrls: ['./application-documents-list.component.scss'],
})
export class ApplicationDocumentsListComponent {
	@Input() documents: ApplicantDocument[] = [];
	USER_TYPES = USER_TYPES;

	constructor(public currentUserService: CurrentUserService) {}

	downloadFile(document: ApplicantDocument): void {
		downloadFileUsingUrl(apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(document.file)));
	}
}
