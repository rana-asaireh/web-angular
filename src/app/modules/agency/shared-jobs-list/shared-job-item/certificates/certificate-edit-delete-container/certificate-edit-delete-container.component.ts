import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { apiPaths } from '@shared/api-paths';
import { Certificate } from '@shared/models/certificate.model';
import { isVideo, viewFile, downloadFile } from '@shared/utilities/download-file';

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

	constructor(private router: Router, private route: ActivatedRoute, private translateService: TranslateService) {}

	ngOnInit(): void {
		this.getNotFoundTranslation();
	}

	downloadOrViewFile(fileKey: any): void {
		const fileUrl = apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(fileKey));
		if (!isVideo(fileKey)) {
			viewFile(fileKey, this.route, this.router);
		} else {
			downloadFile(fileUrl);
		}
	}

	getNotFoundTranslation(): void {
		this.notFoundTranslation = this.translateService.instant('others.not_found');
	}
}
