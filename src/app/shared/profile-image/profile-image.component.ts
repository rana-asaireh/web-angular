import { Component, Input, OnInit } from '@angular/core';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { DEFAULT_USER_LOGO_CLASS } from '@shared/constants/users';
import { FilesService } from '@shared/services/files.service';

@Component({
	selector: 'hyr-profile-image',
	templateUrl: './profile-image.component.html',
	styleUrls: ['./profile-image.component.scss'],
})
export class ProfileImageComponent implements OnInit {
	@Input() profileLink: string | undefined;
	profileImage!: SafeUrl;
	DEFAULT_USER_LOGO_CLASS = DEFAULT_USER_LOGO_CLASS;

	constructor(private sanitizer: DomSanitizer, private filesService: FilesService) {}

	ngOnInit(): void {
		if (this.profileLink) {
			this.getProfileImage();
		}
	}

	getProfileImage(): void {
		this.filesService.getFile(this.profileLink as string).subscribe(res => {
			const objectURL = URL.createObjectURL(res);
			this.profileImage = this.sanitizer.bypassSecurityTrustUrl(objectURL);
		});
	}
}
