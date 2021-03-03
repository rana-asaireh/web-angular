import { Component, Input, OnInit } from '@angular/core';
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
			const a = document.createElement('a');
			const objectUrl = URL.createObjectURL(res);
			a.href = objectUrl;
			a.download = this.fileName;
			a.click();
			URL.revokeObjectURL(objectUrl);
		});
	}
}
