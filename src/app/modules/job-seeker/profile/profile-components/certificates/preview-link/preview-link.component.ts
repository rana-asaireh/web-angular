import { Component, Input, OnInit } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { downloadFile } from '@shared/utilities/download-file';

@Component({
	selector: 'hyr-preview-link',
	templateUrl: './preview-link.component.html',
	styleUrls: ['./preview-link.component.scss'],
})
export class PreviewLinkComponent implements OnInit {
	@Input() fileName = '';
	fileObject = {
		name: '',
		link: '',
	};
	constructor() {}

	ngOnInit(): void {}

	getCertificate(): void {
		downloadFile(apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(this.fileName)));
	}
}
