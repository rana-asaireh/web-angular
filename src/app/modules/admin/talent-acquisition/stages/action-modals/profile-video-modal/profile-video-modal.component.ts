import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { TalentAcquisitionService } from '../../../services/talent-acquisition.service';
import { DomSanitizer } from '@angular/platform-browser';

@Component({
	selector: 'hyr-profile-video-modal',
	templateUrl: './profile-video-modal.component.html',
	styleUrls: ['./profile-video-modal.component.scss'],
})
export class ProfileVideoModalComponent implements OnInit {
	constructor(private talentAcquisitionService: TalentAcquisitionService, private sanitizer: DomSanitizer) {}

	@Input() video: any;
	@Output() shareVideo = new EventEmitter<any>();
	@Output() closeModal = new EventEmitter<any>();

	ngOnInit(): void {
		this.getProfileVideo();
	}

	getProfileVideo(): void {
		if (this.video) {
			this.talentAcquisitionService.getFile(this.video).subscribe(res => {
				const objectURL = URL.createObjectURL(res);
				this.video = this.sanitizer.bypassSecurityTrustUrl(objectURL);
			});
		}
	}
}
