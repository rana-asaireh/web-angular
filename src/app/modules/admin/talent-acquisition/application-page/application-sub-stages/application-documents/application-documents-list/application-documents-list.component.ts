import { Component, Input, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { ApplicantDocument } from '@shared/models/applicant';
import { formatDate } from '@angular/common';
import { apiPaths } from '@shared/api-paths';
import { downloadFile as downloadFileUsingUrl } from '@shared/utilities/download-file';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { USER_TYPES } from '@shared/constants/users';

@Component({
	selector: 'hyr-application-documents-list',
	templateUrl: './application-documents-list.component.html',
	styleUrls: ['./application-documents-list.component.scss'],
})
export class ApplicationDocumentsListComponent implements OnInit {
	@Input() documents: ApplicantDocument[] = [];
	isCandidate = false;
	constructor(private translateService: TranslateService, private currentUserService: CurrentUserService) {}

	ngOnInit(): void {
		this.isCandidate = this.currentUserService.getUserType() === USER_TYPES.JOB_SEEKER;
	}

	downloadFile(document: ApplicantDocument): void {
		downloadFileUsingUrl(apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(document.file)));
	}

	renderHtml(isCandidate: boolean, document: ApplicantDocument, documentRole?: string): string {
		return `<div class='fs-16 text-headings'>
      				${document.name}
    			</div>
				<div >
    				${
						isCandidate
							? ''
							: `<div class=' fs-12 text-body '>
      					<span class='info-label'>${this.translateService.instant('talent_acquisition.uploaded_by')}:</span>
						${document.created_by.name} ${documentRole}
    				</div>`
					}
    				<div class=' fs-12  date-label text-body'>
					${
						isCandidate
							? ''
							: `<span class='info-label'>${this.translateService.instant(
									'talent_acquisition.date_of_upload',
							  )}:</span>`
					}
						${formatDate(document.created_at, 'dd MMM, yyyy - HH:mma', 'en-US')}
    				</div>
				</div>`;
	}

	renderLabel(document: ApplicantDocument): string {
		const documentRole =
			document?.created_by?.type !== USER_TYPES.JOB_SEEKER
				? document?.created_by?.roles[0]?.translations
					? `(${
							document?.created_by?.roles[0]?.translations?.[
								this.currentUserService.getCurrentLanguage().toUpperCase()
							].name
					  })`
					: `(${document?.created_by?.roles[0]?.name})`
				: '';

		return this.renderHtml(this.isCandidate, document, documentRole);
	}
}
