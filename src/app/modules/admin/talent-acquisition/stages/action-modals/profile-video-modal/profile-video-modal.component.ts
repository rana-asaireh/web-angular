import { Component, EventEmitter, OnInit, Output } from '@angular/core';

@Component({
	selector: 'hyr-profile-video-modal',
	templateUrl: './profile-video-modal.component.html',
	styleUrls: ['./profile-video-modal.component.scss'],
})
export class ProfileVideoModalComponent implements OnInit {
	constructor() {}

	@Output() shareVideo = new EventEmitter<any>();
	@Output() closeModal = new EventEmitter<any>();

	ngOnInit(): void {}
}
