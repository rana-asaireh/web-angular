import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { DROPDOWN_VALUES, INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { OTHER_ID_CANCELLATION_REASONS } from '@shared/constants/general';

@Component({
	selector: 'hyr-cancel-job-post-modal',
	templateUrl: './cancel-job-post-modal.component.html',
	styleUrls: ['./cancel-job-post-modal.component.scss'],
})
export class CancelJobPostModalComponent implements OnInit {
	@Input() header = '';
	@Input() body = '';
	@Input() isLoading = false;
	@Input() hasHiringManagers = false;
	@Input() isJobPublished = false;
	@Output() formSubmitted = new EventEmitter();
	OTHER_ID_CANCELLATION_REASONS = OTHER_ID_CANCELLATION_REASONS;
	formGroup: FormGroup = new FormGroup({});
	modalSchema!: ModalWrapper;
	cancellationReasons: DynamicInput = {
		key: 'cancellation_reason',
		label: 'talent_acquisition.cancellation_reason',
		type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
		dropdown_values_key: DROPDOWN_VALUES.CANCELLATION_REASON,
		validations: {
			exists: true,
		},
		config: {
			removeControllerOnDestroy: true,
		},
	};
	reason: DynamicInput = {
		key: 'reason',
		type: INPUT_BUILDER_TYPES.FREE_TEXT,
		label: 'talent_acquisition.reason_v2',
		validations: {
			exists: true,
		},
		config: {
			removeControllerOnDestroy: true,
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

	constructor(public modal: NgbActiveModal) {}

	ngOnInit(): void {
		this.modalSchema = {
			title: this.header,
			scrollable: false,
			submitLabel: 'others.submit',
		};
	}

	submitForm(): void {
		this.formGroup.markAllAsTouched();
		if (this.formGroup.valid) {
			const formGroupValue = this.formGroup.value;
			this.formSubmitted.emit(formGroupValue);
		}
	}
}
