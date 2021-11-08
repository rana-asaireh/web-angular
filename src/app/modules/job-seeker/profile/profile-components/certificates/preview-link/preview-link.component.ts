import { Component, Input, OnInit } from '@angular/core';
import { FilesService } from '@shared/services/files.service';
import { downloadFileUsingBlob } from '@shared/utilities/download-file';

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
	constructor(private filesService: FilesService) {}

	ngOnInit(): void {}
	getCertificate(): void {
		this.filesService.getFile(this.fileName).subscribe(res => {
			downloadFileUsingBlob(this.fileName, res);
		});
	}
}
