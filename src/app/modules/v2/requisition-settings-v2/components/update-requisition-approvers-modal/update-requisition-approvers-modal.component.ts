import { Component, Input } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { FinalApprovers } from '@shared/models/offer-requisition.model';

@Component({
	selector: 'hyr-update-requisition-approvers-modal',
	templateUrl: './update-requisition-approvers-modal.component.html',
	styleUrls: ['./update-requisition-approvers-modal.component.scss'],
})
export class UpdateRequisitionApproversModalComponent {
	@Input() approvers!: FinalApprovers[];
	modalSchema: ModalWrapper = {
		title: 'settings.requisitions.update_approvers',
		submitLabel: 'others.update',
	};
	formGroup = new FormGroup({});

	constructor(private activeModal: NgbActiveModal) {}

	updateApprovers(): void {
		this.formGroup.markAllAsTouched();
		if (this.formGroup.valid) {
			this.activeModal.close(this.formGroup.value.levels);
		}
	}
}
