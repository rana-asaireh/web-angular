import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { ModalType, ModalWrapper } from '@shared/models/modal-wrapper.model';

export enum MODAL_TYPES {
	CONFIRMATION,
	SUCCESS,
	ERROR,
	FORM,
}
@Component({
	selector: 'hyr-confirmation-modal',
	templateUrl: './modal.component.html',
	styleUrls: ['./modal.component.scss'],
})
export class ModalComponent implements OnInit {
	@Input() header = '';
	@Input() body = '';
	@Input() hint = '';
	@Input() type: MODAL_TYPES = MODAL_TYPES.CONFIRMATION;
	@Input() inputs: DynamicInput[] = [];
	@Input() submitLabel?: string;
	@Input() closeLabel?: string;
	@Input() showCancelButton = true;
	@Input() confirmationType: ModalType = 'danger';
	@Input() isSubmitButtonShown = true;
	@Input() isLoading = false;
	@Input() closeModalOnSubmit = true;
	@Output() formSubmitted = new EventEmitter();
	@Output() closeModalClicked = new EventEmitter();

	formGroup: FormGroup = new FormGroup({});
	modalTypes = MODAL_TYPES;
	modalSchema!: ModalWrapper;

	constructor(public modal: NgbActiveModal) {}

	ngOnInit(): void {
		this.modalSchema = {
			title: this.header || 'others.confirmation',
			submitLabel: this.submitLabel || 'others.submit',
			closeLabel: this.closeLabel,
			type: this.confirmationType,
			isSubmitButtonShown: this.isSubmitButtonShown,
			scrollable: false,
		};
	}

	submitForm(): void {
		this.formGroup.markAllAsTouched();
		if (this.formGroup.valid) {
			const formGroupValue = this.formGroup.value;
			this.formSubmitted.emit(formGroupValue);
			if (this.closeModalOnSubmit) {
				this.modal.close(formGroupValue);
			}
		}
	}

	closeButtonClicked(): void {
		this.closeModalClicked.emit();
	}
}
