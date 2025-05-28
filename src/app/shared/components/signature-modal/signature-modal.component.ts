import { Component } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { ToastService } from '@shared/services/toast/toast.service';

@Component({
	selector: 'hyr-signature-modal',
	templateUrl: './signature-modal.component.html',
})
export class SignatureModalComponent {
	formGroup: FormGroup = new FormGroup({});
	modalSchema: ModalWrapper = {
		title: 'settings.stages_builder.add_e_signature',
	};

	constructor(private activeModal: NgbActiveModal, private toastService: ToastService) {}

	isSignatureFilled(): boolean {
		return Object.values(this.formGroup.value).some(Boolean);
	}

	submit(): void {
		if (!this.isSignatureFilled()) {
			this.toastService.showToastMessage({
				message: 'talent_acquisition.please_add_your_signature',
				isWarning: true,
			});
			return;
		}
		this.activeModal.close(this.formGroup.value);
	}
}
