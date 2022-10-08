import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';

@Component({
	selector: 'hyr-copy-job-post-modal',
	templateUrl: './copy-job-post-modal.component.html',
	styleUrls: ['./copy-job-post-modal.component.scss'],
})
export class CopyJobPostModalComponent implements OnInit {
	formGroup: FormGroup = new FormGroup({});
	modalSchema: ModalWrapper = {
		title: 'man_power_plan.copy_job',
		submitLabel: 'others.ok',
		type: 'submit',
		submitDisabled: false,
	};

	constructor(public activeModal: NgbActiveModal) {}

	ngOnInit(): void {}

	submitModal(): void {
		this.formGroup.markAllAsTouched();
		if (this.formGroup.valid) {
			this.activeModal.close(this.formGroup.value);
		}
	}
}
