import { Component, Input } from '@angular/core';
import { ApplicantDocument } from '@shared/models/applicant';
import { USER_TYPES } from '@shared/constants/users';
import { FilesService } from '@shared/services/files.service';
import { STATUS } from '@shared/constants/general';

@Component({
	selector: 'hyr-application-documents-list',
	templateUrl: './application-documents-list.component.html',
	styleUrls: ['./application-documents-list.component.scss'],
})
export class ApplicationDocumentsListComponent {
	@Input() documents: ApplicantDocument[] = [];
	USER_TYPES = USER_TYPES;
	encodeURIComponent = encodeURIComponent;
	STATUS = STATUS;

	constructor(public filesService: FilesService) {}
}
