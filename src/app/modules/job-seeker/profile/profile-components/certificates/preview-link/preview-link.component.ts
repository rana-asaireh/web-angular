import { Component, Input, OnInit } from '@angular/core';
import { downloadFile } from '@shared/utilities/download-file';
import { ProfileService } from '../../../services/profile.service';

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
	constructor(private profileService: ProfileService) {}

	ngOnInit(): void {}
	getCertificate(): void {
		this.profileService.getFile(this.fileName).subscribe(res => {
			downloadFile(this.fileName, res);
		});
	}
}
