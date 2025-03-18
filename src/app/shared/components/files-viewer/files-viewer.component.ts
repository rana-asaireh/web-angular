import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { apiPaths } from '@shared/api-paths';
import { documentType, viewerType } from '@shared/constants/inputs';
import { FilesService } from '@shared/services/files.service';
import { downloadFileUsingBlob, isPdf } from '@shared/utilities/download-file';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

@Component({
	selector: 'hyr-files-viewer',
	templateUrl: './files-viewer.component.html',
	styleUrls: ['./files-viewer.component.scss'],
})
export class FilesViewerComponent implements OnInit {
	fileUrl = '';
	sanitizedFileUrl: SafeResourceUrl = '';
	fileKey = '';
	documentLoaded = false;
	type: documentType = undefined;
	viewer: viewerType = 'office';

	constructor(private route: ActivatedRoute, private filesService: FilesService, private sanitizer: DomSanitizer) {}

	ngOnInit(): void {
		this.fileKey = this.route.snapshot.queryParams?.fileKey || '';
		this.type = isPdf(this.fileKey) ? 'PDF' : 'other';
		this.generateFileUrl();
	}

	generateFileUrl() {
		this.fileUrl = apiPaths.files.getFile.replace('{file_key}', this.fileKey);
		if (this.type === 'PDF') {
			this.sanitizedFileUrl = this.sanitizer.bypassSecurityTrustResourceUrl(
				`http://docs.google.com/gview?url=${this.fileUrl}&embedded=true`,
			);
		}
	}

	downloadFile(): void {
		this.filesService.getFile(this.fileKey).subscribe(res => {
			downloadFileUsingBlob(this.fileKey, res);
		});
	}

	onDocumentLoaded(): void {
		this.documentLoaded = true;
	}
}
