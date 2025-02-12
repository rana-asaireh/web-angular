import { Component, Input } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { JobPost } from '@shared/models/job-post.model';

@Component({
	selector: 'hyr-close-job-post-modal',
	templateUrl: './close-job-post-modal.component.html',
	styleUrls: ['./close-job-post-modal.component.scss'],
})
export class CloseJobPostModalComponent {
	@Input() isHiringManager!: JobPost;
	formGroup: FormGroup = new FormGroup({});
	sendEmail: DynamicInput = {
		key: 'send_email',
		label: 'man_power_plan.send_regret_email_to_candidates_v1',
		value: false,
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
			isSwitch: true,
			switchSize: 'sm',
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
			switchSize: 'sm',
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
			switchSize: 'sm',
		},
	};
	modalSchema: ModalWrapper = {
		title: 'man_power_plan.close_job_post_confirmation',
		submitLabel: 'others.ok',
	};

	constructor(public modal: NgbActiveModal) {}

	closeJobPost(): void {
		this.modal.close({
			sendEmail: this.formGroup.value.send_email || false,
			moveToUnsuccessfulStage: !!!this.formGroup.value.move_to_unsuccessful_stage,
			notifyHiringManagers: this.formGroup.value.notify_hiring_managers || false,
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
