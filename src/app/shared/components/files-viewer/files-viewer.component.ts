import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { apiPaths } from '@shared/api-paths';
import { documentType, viewerType } from '@shared/constants/inputs';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { FilesService } from '@shared/services/files.service';
import { downloadFileUsingBlob, isPdf } from '@shared/utilities/download-file';

@Component({
	selector: 'hyr-files-viewer',
	templateUrl: './files-viewer.component.html',
	styleUrls: ['./files-viewer.component.scss'],
})
export class FilesViewerComponent implements OnInit {
	fileUrl = '';
	fileKey = '';
	blobFile: Blob | undefined;
	canShowDownloadButton = false;
	documentLoaded = false;
	type: documentType = undefined;
	viewer: viewerType = 'office';

	constructor(
		private route: ActivatedRoute,
		private filesService: FilesService,
		private currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {
		this.fileKey = this.route.snapshot.queryParams?.fileKey || '';
		this.type = isPdf(this.fileKey) ? 'PDF' : 'other';
		this.generateFileUrl();
		this.checkIfDownloadable();
	}

	generateFileUrl() {
		const currentUserToken = this.currentUserService?.getUserData()?.token;
		this.fileUrl = `${apiPaths.files.getFile.replace('{file_key}', this.fileKey)}&token=${currentUserToken}`;
	}

	checkIfDownloadable(): void {
		this.filesService.getFile(this.fileKey, true).subscribe(res => {
			this.canShowDownloadButton = !!res;
			this.blobFile = res;
		});
	}

	downloadFile(): void {
		downloadFileUsingBlob(this.fileKey, this.blobFile);
	}

	onDocumentLoaded(): void {
		this.documentLoaded = true;
	}
}
