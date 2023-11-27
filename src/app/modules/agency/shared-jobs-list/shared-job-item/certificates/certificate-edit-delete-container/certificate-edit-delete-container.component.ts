import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { apiPaths } from '@shared/api-paths';
import { Certificate } from '@shared/models/certificate.model';
import { isVideo, viewFile, downloadFile } from '@shared/utilities/download-file';

@Component({
	selector: 'hyr-certificate-edit-delete-container',
	templateUrl: './certificate-edit-delete-container.component.html',
	styleUrls: ['./certificate-edit-delete-container.component.scss'],
})
export class CertificateEditDeleteContainerComponent {
	@Input() certificates?: Certificate[];
	@Output() editCertificateClicked = new EventEmitter();
	@Output() deleteCertificateClicked = new EventEmitter();

	constructor(private router: Router, private route: ActivatedRoute) {}

	downloadOrViewFile(fileKey: any): void {
		const fileUrl = apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(fileKey));
		if (!isVideo(fileKey)) {
			viewFile(fileUrl, fileKey, this.route, this.router);
		} else {
			downloadFile(fileUrl);
		}
	}
}
