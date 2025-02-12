import { Component, Input } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
	selector: 'hyr-cancel-job-post-modal',
	templateUrl: './cancel-job-post.component.html',
	styleUrls: ['./cancel-job-post.component.scss'],
})
export class CancelJobPostModalComponent {
	@Input() isHiringManager!: string[];
	formGroup = new FormGroup({});
	notifyHiringManagers: DynamicInput = {
		key: 'notify_hiring_managers',
		label: 'man_power_plan.notify_hiring_managers',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: false,
		config: {
			hideTopLabel: true,
			isSwitch: true,
			switchSize: 'sm',
		},
	};
	modalSchema: ModalWrapper = {
		title: 'talent_acquisition.cancel',
		submitLabel: 'talent_acquisition.submit',
	};

	constructor(public modal: NgbActiveModal) {}

	closeJobPost(): void {
		const formValues = this.formGroup.value;
		this.modal.close({
			sendEmail: formValues.send_email || false,
			moveToUnsuccessfulStage: !!!formValues.move_to_unsuccessful_stage,
			notifyHiringManagers: formValues.notify_hiring_managers || false,
		});
	}
}
