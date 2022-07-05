import { formatDate } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { apiPaths } from '@shared/api-paths';
import { ApplicantDocument } from '@shared/models/applicant';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { downloadFile as downloadFileUsingUrl } from '@shared/utilities/download-file';
import { TalentAcquisitionService } from '../../../services/talent-acquisition.service';
import { USER_TYPES } from '@shared/constants/users';

@Component({
	selector: 'hyr-application-documents',
	templateUrl: './application-documents.component.html',
	styleUrls: ['./application-documents.component.scss'],
})
export class ApplicationDocumentsComponent implements OnInit {
	@Input() applicationId?: string;
	@Output() documentUpdated: EventEmitter<any> = new EventEmitter();
	documents: ApplicantDocument[] = [];

	constructor(
		private talentAcquisitionService: TalentAcquisitionService,
		private currentUserService: CurrentUserService,
		private translateService: TranslateService,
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
					this.documentUpdated.emit({ count: data.length, type: 'updateCounterFromDataBase' });
				});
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

	downloadFile(document: ApplicantDocument): void {
		downloadFileUsingUrl(
			apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(document.file)),
			document.file,
		);
	}

	downloadAllFiles(): void {
		const files = this.documents.map(document => 'files=' + encodeURIComponent(document.file)).join('&');
		downloadFileUsingUrl(apiPaths.files.getFiles + '?' + files, 'Documents.zip');
	}

	renderLabel(document: ApplicantDocument): string {
		return `<div class='fs-16'>
      				${document.name}
    			</div>
				<div class='d-flex justify-content-between'>
    				<div class='font-italic fs-10 text-truncate mr-2'>
      					<span class='info-label'>${this.translateService.instant('talent_acquisition.uploaded_by')}:</span>
						${document.created_by.name} (${document.roles})
    				</div>
    				<div class='font-italic fs-10 text-truncate date-label'>
    					<span class='info-label'>${this.translateService.instant('talent_acquisition.date_of_upload')}:</span>
						${formatDate(document.created_at, 'dd MMM, yyyy - HH:mma', 'en-US')}
    				</div>
				</div>`;
	}
}
