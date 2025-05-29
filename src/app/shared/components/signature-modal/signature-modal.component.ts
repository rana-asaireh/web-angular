import { Component, EventEmitter, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { SignatureData } from '@shared/models/dynamic-document.model';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';

@Component({
	selector: 'hyr-signature-modal',
	templateUrl: './signature-modal.component.html',
})
export class SignatureModalComponent {
	@Output() formSubmitted = new EventEmitter<SignatureData>();
	formGroup: FormGroup = new FormGroup({});
	modalSchema: ModalWrapper = {
		title: 'settings.stages_builder.add_e_signature',
	};

	submit(): void {
		this.formSubmitted.emit(this.formGroup.value);
	}
}
