import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { apiPaths } from '@shared/api-paths';
import { GOOGLE_CHECK_INTERVAL, GOOGLE_MAX_CHECKS } from '@shared/constants/general';
import { FilesService } from '@shared/services/files.service';
import { downloadFileUsingBlob } from '@shared/utilities/download-file';

@Component({
	selector: 'hyr-files-viewer',
	templateUrl: './files-viewer.component.html',
	styleUrls: ['./files-viewer.component.scss'],
})
export class FilesViewerComponent implements OnInit {
	fileUrl = '';
	fileKey = '';
	documentLoaded = false;
	GOOGLE_CHECK_INTERVAL = GOOGLE_CHECK_INTERVAL;
	GOOGLE_MAX_CHECKS = GOOGLE_MAX_CHECKS;

	constructor(private route: ActivatedRoute, private filesService: FilesService) {}

	ngOnInit(): void {
		this.fileKey = this.route.snapshot.queryParams?.fileKey || '';
		this.fileUrl = apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(this.fileKey));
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
