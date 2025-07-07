import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { apiPaths } from '@shared/api-paths';
import { Certificate } from '@shared/models/certificate.model';
import { FilesService } from '@shared/services/files.service';
import { isVideo, downloadFile } from '@shared/utilities/download-file';

@Component({
	selector: 'hyr-certificate-edit-delete-container',
	templateUrl: './certificate-edit-delete-container.component.html',
	styleUrls: ['./certificate-edit-delete-container.component.scss'],
})
export class CertificateEditDeleteContainerComponent implements OnInit {
	@Input() certificates?: Certificate[];
	@Output() editCertificateClicked = new EventEmitter();
	@Output() deleteCertificateClicked = new EventEmitter();
	notFoundTranslation = '';

	constructor(private translateService: TranslateService, private filesService: FilesService) {}

	ngOnInit(): void {
		this.getNotFoundTranslation();
	}

	downloadOrViewFile(fileKey: any): void {
		const fileUrl = apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(fileKey));
		if (!isVideo(fileKey)) {
			this.filesService.openFile(fileKey);
		} else {
			downloadFile(fileUrl);
		}
	}

	getNotFoundTranslation(): void {
		this.notFoundTranslation = this.translateService.instant('others.not_found');
	}
}
