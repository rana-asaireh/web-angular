import { Component, Input, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { ApplicantDocument } from '@shared/models/applicant';
import { formatDate } from '@angular/common';
import { apiPaths } from '@shared/api-paths';
import { downloadFile as downloadFileUsingUrl } from '@shared/utilities/download-file';

@Component({
	selector: 'hyr-application-documents-list',
	templateUrl: './application-documents-list.component.html',
	styleUrls: ['./application-documents-list.component.scss'],
})
export class ApplicationDocumentsListComponent implements OnInit {
	@Input() documents: ApplicantDocument[] = [];
	constructor(private translateService: TranslateService) {}

	ngOnInit(): void {}

	downloadFile(document: ApplicantDocument): void {
		downloadFileUsingUrl(
			apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(document.file)),
			document.file,
		);
	}

	renderLabel(document: ApplicantDocument): string {
		return `<div class='fs-16 text-headings'>
      				${document.name}
    			</div>
				<div >
    				<div class=' fs-12 text-body '>
      					<span class='info-label'>${this.translateService.instant('talent_acquisition.uploaded_by')}:</span>
						${document.created_by.name} (${document.roles})
    				</div>
    				<div class=' fs-12  date-label text-body'>
    					<span class='info-label'>${this.translateService.instant('talent_acquisition.date_of_upload')}:</span>
						${formatDate(document.created_at, 'dd MMM, yyyy - HH:mma', 'en-US')}
    				</div>
				</div>`;
	}
}
