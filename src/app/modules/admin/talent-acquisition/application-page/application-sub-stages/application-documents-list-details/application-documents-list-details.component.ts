import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { TalentAcquisitionService } from '../../../services/talent-acquisition.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ApplicantDocument } from '@shared/models/applicant';
import { USER_TYPES } from '@shared/constants/users';
import { apiPaths } from '@shared/api-paths';
import { downloadFile as downloadFileUsingUrl } from '@shared/utilities/download-file';

@Component({
	selector: 'hyr-application-documents-list-details',
	templateUrl: './application-documents-list-details.component.html',
	styleUrls: ['./application-documents-list-details.component.scss'],
})
export class ApplicationDocumentsListDetailsComponent implements OnInit {
	@Input() applicationId?: string;
	@Output() documentUpdated: EventEmitter<any> = new EventEmitter();

	documents: ApplicantDocument[] = [];
	isLoading = false;

	constructor(
		private talentAcquisitionService: TalentAcquisitionService,
		private currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {
		this.loadDocuments();
	}

	loadDocuments(): void {
		if (this.applicationId) {
			this.isLoading = true;
			this.talentAcquisitionService.getApplicationDocuments(this.applicationId).subscribe(
				(data: ApplicantDocument[]) => {
					this.isLoading = false;
					this.translateRoles(data);
					this.documents = data;
					this.documentUpdated.emit({ count: data.length, type: 'updateCounterFromDataBase' });
				},
				() => {
					this.isLoading = false;
				},
			);
		}
	}

	translateRoles(documents: ApplicantDocument[]): void {
		const lang = this.currentUserService.getCurrentLanguage()?.toUpperCase() || 'EN';
		documents.forEach(document => {
			if (document.created_by.type === USER_TYPES.ADMIN) {
				document.roles = document.created_by.roles
					.map(role => (role?.translations ? role.translations[lang].name : role.name))
					.join(', ');
			} else {
				document.roles = document.created_by.type;
			}
		});
	}

	downloadAllFiles(): void {
		const files = this.documents.map(document => 'files=' + encodeURIComponent(document.file)).join('&');
		downloadFileUsingUrl(apiPaths.files.getFiles + '?' + files, 'Documents.zip');
	}
}
