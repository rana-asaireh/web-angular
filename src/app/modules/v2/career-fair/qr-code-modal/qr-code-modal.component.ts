import { Component, Input, OnInit } from '@angular/core';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';

@Component({
	selector: 'hyr-qr-code-modal',
	templateUrl: './qr-code-modal.component.html',
	styleUrls: ['./qr-code-modal.component.scss'],
})
export class QrCodeModalComponent implements OnInit {
	@Input() qrdata = '';
	modalSchema!: ModalWrapper;

	constructor() {}

	ngOnInit(): void {
		this.modalSchema = {
			title: 'career_fair_events.qr_code',
			type: 'submit',
			isSubmitButtonShown: false,
		};
	}
}
