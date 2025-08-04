import { Component, Input } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';

@Component({
	selector: 'hyr-close-job-post-modal',
	templateUrl: './close-job-post-modal.component.html',
	styleUrls: ['./close-job-post-modal.component.scss'],
})
export class CloseJobPostModalComponent {
	@Input() hiringManagers!: string[];
	@Input() confirmationMessage?: string;
	formGroup: FormGroup = new FormGroup({});
	sendEmail: DynamicInput = {
		key: 'send_email',
		label: 'man_power_plan.send_regret_email_to_candidates_v1',
		value: false,
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
			isSwitch: true,
		},
	};
	preventMoveToUnsuccessfulStageCheckbox: DynamicInput = {
		key: 'move_to_unsuccessful_stage',
		label: 'man_power_plan.move_to_unsuccessful_stage',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: false,
		config: {
			hideTopLabel: true,
			isSwitch: true,
		},
	};
	notifyHiringManagers: DynamicInput = {
		key: 'notify_hiring_managers',
		label: 'man_power_plan.notify_hiring_managers',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: false,
		config: {
			hideTopLabel: true,
			isSwitch: true,
		},
	};
	modalSchema: ModalWrapper = {
		title: 'man_power_plan.close_job_post_confirmation',
		submitLabel: 'man_power_plan.yes',
		closeLabel: 'man_power_plan.no',
		scrollable: false,
	};

	constructor(public modal: NgbActiveModal) {}

	closeJobPost(): void {
		const { send_email, move_to_unsuccessful_stage, notify_hiring_managers } = this.formGroup.value;
		this.modal.close({
			send_email: !!send_email,
			move_to_unsuccessful_stage: !move_to_unsuccessful_stage,
			notify_hiring_managers: !!notify_hiring_managers,
		});
	}

	updateCheckboxValue(event: { event: { control: FormControl }; input: DynamicInput }): void {
		if (event?.event?.control?.value) {
			this.formGroup.controls?.[
				event.input.key === this.sendEmail.key ? 'move_to_unsuccessful_stage' : 'send_email'
			].patchValue(false);
		}
	}
}
