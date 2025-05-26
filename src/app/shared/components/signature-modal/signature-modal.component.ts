import { Component } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';

@Component({
	selector: 'hyr-signature-modal',
	templateUrl: './signature-modal.component.html',
})
export class SignatureModalComponent {
	formGroup: FormGroup = new FormGroup({});
	modalSchema: ModalWrapper = {
		title: 'settings.stages_builder.add_e_signature',
	};

	constructor(private activeModal: NgbActiveModal) {}

	submit(): void {
		if (this.formGroup.valid) {
			this.activeModal.close(this.formGroup.value);
		}
	}
}
