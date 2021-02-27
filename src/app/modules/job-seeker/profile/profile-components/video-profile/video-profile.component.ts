import { ProfileBaseComponent } from './../profile-base/profile-base.component';
import { Component, OnInit } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { ProfileService } from '../../services/profile.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
	selector: 'hyr-video-profile',
	templateUrl: './video-profile.component.html',
	styleUrls: ['./video-profile.component.scss'],
})
export class VideoProfileComponent extends ProfileBaseComponent implements OnInit {
	schema = {
		profile_video: { existed: false, type: 'video' },
	};
	profileVideo: any;

	constructor(private profileService: ProfileService, private sanitizer: DomSanitizer, modalService: NgbModal) {
		super(modalService);
	}

	ngOnInit(): void {
		super.ngOnInit();
		this.getProfileVideo();
	}

	getProfileVideo(): void {
		if (this.fields?.profile_video) {
			this.profileService.getFile(this.fields?.profile_video).subscribe(res => {
				const objectURL = URL.createObjectURL(res);
				this.profileVideo = this.sanitizer.bypassSecurityTrustUrl(objectURL);
			});
		}
	}
}
