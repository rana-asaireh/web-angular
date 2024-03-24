import { Component, Input, OnInit } from '@angular/core';
import { SafeResourceUrl } from '@angular/platform-browser';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';

@Component({
	selector: 'hyr-picture-modal',
	templateUrl: './picture-modal.component.html',
	styleUrls: ['./picture-modal.component.scss'],
})
export class PictureModalComponent implements OnInit {
	@Input() imgSrc: SafeResourceUrl = '';
	@Input() title = '';
	modalSchema!: ModalWrapper;

	ngOnInit(): void {
		this.modalSchema = {
			title: this.title,
			isSubmitButtonShown: false,
		};
	}
}
