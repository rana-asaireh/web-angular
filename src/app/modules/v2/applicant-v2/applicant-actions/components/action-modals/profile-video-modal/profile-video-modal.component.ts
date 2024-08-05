import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';

@Component({
	selector: 'hyr-profile-video-modal',
	templateUrl: './profile-video-modal.component.html',
	styleUrls: ['./profile-video-modal.component.scss'],
})
export class ProfileVideoModalComponent implements OnInit {
	constructor() {}

	@Input() video: any;
	@Output() shareVideo = new EventEmitter<any>();
	@Output() closeModal = new EventEmitter<any>();
	modalSchema: ModalWrapper = {
		title: 'talent_acquisition.profile_video',
		isSubmitButtonShown: false,
	};

	ngOnInit(): void {
		this.getProfileVideo();
	}

	getProfileVideo(): void {
		if (this.video) {
			this.video = apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(this.video));
		}
	}

	onClose(): void {
		this.closeModal.emit();
	}
}
