import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { Subject, takeUntil } from 'rxjs';

@Component({
	selector: 'hyr-close-job-post-modal',
	templateUrl: './close-job-post-modal.component.html',
	styleUrls: ['./close-job-post-modal.component.scss'],
})
export class CloseJobPostModalComponent implements OnInit, OnDestroy {
	@Input() hiringManagers!: string[];
	@Input() confirmationMessage?: string;
	private destroy$ = new Subject<void>();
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
	sendToUnsuccessfulToggle: DynamicInput = {
		key: 'send_to_unsuccessful',
		label: 'man_power_plan.send_to_unsuccessful',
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

	ngOnInit(): void {
		this.setupSendToUnsuccessfulListener();
	}

	private setupSendToUnsuccessfulListener(): void {
		const sendToUnsuccessful = this.formGroup.get('send_to_unsuccessful');
		const sendEmail = this.formGroup.get('send_email');

		sendToUnsuccessful?.valueChanges.pipe(takeUntil(this.destroy$)).subscribe((value: boolean) => {
			if (!value) {
				sendEmail?.setValue(false);
			}
		});
	}

	closeJobPost(): void {
		const { send_email, send_to_unsuccessful, notify_hiring_managers } = this.formGroup.value;
		this.modal.close({
			send_email: !!send_email,
			move_to_unsuccessful_stage: !!send_to_unsuccessful,
			notify_hiring_managers: !!notify_hiring_managers,
		});
	}

	closeModal() {
		this.modal.close({});
	}

	ngOnDestroy(): void {
		this.destroy$.next();
		this.destroy$.complete();
	}
}
