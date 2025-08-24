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
			scrollable: true,
			...this.modalSchema,
		};
	}

	onSubmitClick(): void {
		this.submitClicked.emit();
	}

	onCloseButtonClicked({ dismissModal }: { dismissModal?: boolean }): void {
		if (!this.isActiveModal() || !dismissModal) {
			this.closeButtonClicked.emit();
		}
		this.activeModal.dismiss(false);
	}

	// We check for `activeModal` because this component can be used in multiple contexts:
	// 1. Opened via `NgbModal.open()` → `activeModal` is provided by ng-bootstrap and can be dismissed/closed.
	// 2. Rendered inline or via a template without `NgbModal` → `activeModal` is undefined, so we must fallback to emitting an event to the parent.
	// This ensures the close/dismiss logic works safely in both cases.
	private isActiveModal(): boolean {
		return this.activeModal instanceof NgbActiveModal && !!Object.keys(this.activeModal).length;
	}
}
