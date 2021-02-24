import { Component, Input, OnInit } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { ProfileService } from '../../services/profile.service';

@Component({
	selector: 'hyr-video-profile',
	templateUrl: './video-profile.component.html',
	styleUrls: ['./video-profile.component.scss'],
})
export class VideoProfileComponent implements OnInit {
	@Input() fields: any;
	profileVideo: any;
	constructor(private profileService: ProfileService, private sanitizer: DomSanitizer) {}

	ngOnInit(): void {
		this.getProfileVideo();
	}

	getProfileVideo(): void {
		this.profileService.getFile(this.fields?.profile_video).subscribe(res => {
			const objectURL = URL.createObjectURL(res);
			this.profileVideo = this.sanitizer.bypassSecurityTrustUrl(objectURL);
		});
	}
}
