import { Component, Input, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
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
		viewFile(this.fileName, this.route, this.router);
	}
}
