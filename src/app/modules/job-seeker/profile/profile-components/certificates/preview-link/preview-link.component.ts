import { Component, Input, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { apiPaths } from '@shared/api-paths';
import { viewFile } from '@shared/utilities/download-file';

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
	constructor(private router: Router, private route: ActivatedRoute) {}

	ngOnInit(): void {}

	getCertificate(): void {
		viewFile(
			apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(this.fileName)),
			this.fileName,
			this.route,
			this.router,
		);
	}
}
