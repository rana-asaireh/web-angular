import { Component, ContentChild, EventEmitter, Input, OnInit, Output, TemplateRef } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { MODAL_TYPE } from '@shared/constants/general';
@Component({
	selector: 'hyr-modal-wrapper',
	templateUrl: './modal-wrapper.component.html',
	styleUrls: ['./modal-wrapper.component.scss'],
})
export class ModalWrapperComponent implements OnInit {
	@Input() modalSchema!: ModalWrapper;
	@Input() isLoading = false;
	@Input() subTitle!: string;
	@Input() subTitleRequiredWithTooltip!: string;
	@Input() submitButtonIsDisabled = false;
	@Output() submitClicked = new EventEmitter();
	@Output() closeButtonClicked = new EventEmitter();
	@ContentChild('itemTemplate') itemTemplateRef!: TemplateRef<any>;
	@ContentChild('buttonsTemplate') buttonsTemplateRef!: TemplateRef<any>;
	MODAL_TYPE = MODAL_TYPE;

	constructor(public activeModal: NgbActiveModal) {}

	ngOnInit(): void {
		this.modalSchema = {
			submitLabel: 'others.save_changes',
			size: '',
			type: 'submit',
			isSubmitButtonDisabled: false,
			isSubmitButtonShown: true,
			isCloseButtonShown: true,
			withPadding: true,
			withDismissOnClose: true,
			...this.modalSchema,
		};
	}

	onSubmitClick(): void {
		this.submitClicked.emit();
	}

	oncloseButtonClicked(): void {
		this.closeButtonClicked.emit();
		if (this.modalSchema.withDismissOnClose) {
			this.activeModal.dismiss(false);
		}
	}
}
