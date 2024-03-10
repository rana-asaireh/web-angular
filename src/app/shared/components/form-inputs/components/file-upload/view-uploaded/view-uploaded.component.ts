import { Component, Input, OnInit } from '@angular/core';
import { SafeResourceUrl } from '@angular/platform-browser';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';

@Component({
	selector: 'hyr-view-uploaded',
	templateUrl: './view-uploaded.component.html',
	styleUrls: ['./view-uploaded.component.scss'],
})
export class ViewUploadedComponent implements OnInit {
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
