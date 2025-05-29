import { Component, Input, OnChanges } from '@angular/core';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { FilesService } from '@shared/services/files.service';

@Component({
	selector: 'hyr-profile-image',
	templateUrl: './profile-image.component.html',
	styleUrls: ['./profile-image.component.scss'],
})
export class ProfileImageComponent implements OnChanges {
	@Input() profileLink: string | undefined;
	@Input() height = 40;
	@Input() width = 40;
	@Input() defaultUserImageFont = 18;
	@Input() source!: string;
	profileImageError = false;
	profileImage!: SafeUrl;

	constructor(private sanitizer: DomSanitizer, private filesService: FilesService) {}

	ngOnChanges(): void {
		if (this.profileLink) {
			this.getProfileImage();
		}
	}

	getProfileImage(): void {
		if (this.source) {
			this.profileLink += `?source=${this.source}`;
		}
		this.filesService.getFile(this.profileLink as string).subscribe(res => {
			const objectURL = URL.createObjectURL(res);
			this.profileImage = this.sanitizer.bypassSecurityTrustUrl(objectURL);
		});
	}
}
