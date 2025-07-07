import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { apiPaths } from '@shared/api-paths';
import { documentType, viewerType } from '@shared/constants/inputs';
import { FilesService } from '@shared/services/files.service';
import { downloadFileUsingBlob, isPdf } from '@shared/utilities/download-file';

@Component({
	selector: 'hyr-files-viewer',
	templateUrl: './files-viewer.component.html',
	styleUrls: ['./files-viewer.component.scss'],
})
export class FilesViewerComponent implements OnInit, OnDestroy {
	fileUrl = '';
	fileKey = '';
	documentLoaded = false;
	type: documentType = undefined;
	viewer: viewerType = 'office';

	constructor(private route: ActivatedRoute, private filesService: FilesService) {}

	ngOnInit(): void {
		this.fileKey = this.route.snapshot.queryParams?.fileKey || '';
		this.type = isPdf(this.fileKey) ? 'PDF' : 'other';
		this.filesService.getFile(this.fileKey).subscribe(res => {
			this.fileUrl = URL.createObjectURL(res);
		});
	}

	generateFileUrl() {
		this.fileUrl = apiPaths.files.getFile.replace('{file_key}', this.fileKey);
	}

	downloadFile(): void {
		this.filesService.getFile(this.fileKey).subscribe(res => {
			downloadFileUsingBlob(this.fileKey, res);
		});
	}

	onDocumentLoaded(): void {
		this.documentLoaded = true;
	}

	ngOnDestroy(): void {
		URL.revokeObjectURL(this.fileUrl);
	}
}
