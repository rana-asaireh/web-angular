import { Component, ContentChild, EventEmitter, Input, OnInit, Output, TemplateRef } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';

@Component({
	selector: 'hyr-modal-wrapper',
	templateUrl: './modal-wrapper.component.html',
	styleUrls: ['./modal-wrapper.component.scss'],
})
export class ModalWrapperComponent implements OnInit {
	@Input() modalSchema!: ModalWrapper;
	@Output() submitClicked = new EventEmitter();
	@Output() closeButtonClicked = new EventEmitter();
	@ContentChild('itemTemplate') itemTemplateRef!: TemplateRef<any>;
	@ContentChild('buttonsTemplate') buttonsTemplateRef!: TemplateRef<any>;

	constructor(public activeModal: NgbActiveModal) {}

	ngOnInit(): void {
		this.modalSchema = {
			submitLabel: 'others.save_changes',
			size: '',
			type: 'submit',
			isSubmitButtonDisabled: false,
			isSubmitButtonShown: true,
			isCloseButtonShown: true,
			...this.modalSchema,
		};
	}

	onSubmitClick(): void {
		this.submitClicked.emit();
	}
}
