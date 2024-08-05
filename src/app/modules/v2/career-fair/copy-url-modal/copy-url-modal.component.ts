import { Component, Input, OnInit } from '@angular/core';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
@Component({
	selector: 'hyr-copy-url-modal',
	templateUrl: './copy-url-modal.component.html',
	styleUrls: ['./copy-url-modal.component.scss'],
})
export class CopyUrlModalComponent implements OnInit {
	@Input() url = '';
	modalSchema!: ModalWrapper;
	isCopied = false;

	ngOnInit(): void {
		this.modalSchema = {
			title: 'others.copy_url',
			type: 'submit',
			isSubmitButtonShown: false,
		};
	}
}
