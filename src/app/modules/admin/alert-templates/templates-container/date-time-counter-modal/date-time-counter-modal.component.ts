import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { Counter } from '@shared/components/form-inputs/components/counter/counter';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';

@Component({
	selector: 'hyr-date-time-counter-modal',
	templateUrl: './date-time-counter-modal.component.html',
	styleUrls: ['./date-time-counter-modal.component.scss'],
})
export class DateTimeCounterModalComponent implements OnInit {
	@Input() initialDays = 0;
	@Input() initialHours = 0;
	formGroup: FormGroup = new FormGroup({});
	isLoading = false;

	daysCounter = new Counter({
		key: 'days',
		label: 'settings.email_templates.num_of_days',
		value: 0,
		config: { isDisabled: true, removeControllerOnDestroy: true },
	});

	hoursCounter = new Counter({
		key: 'hours',
		label: 'settings.email_templates.num_of_hours',
		value: 0,
		config: { isDisabled: true, max: 23, removeControllerOnDestroy: true },
	});

	modalSchema: ModalWrapper = {
		title: 'settings.email_templates.configure_timing_for_email',
		isCloseButtonShown: true,
		scrollable: false,
	};

	constructor(public activeModal: NgbActiveModal, private inputsGenerator: InputsGeneratorService) {}

	ngOnInit(): void {
		this.initializeDateTimeCounters();
	}

	submitForm(): void {
		this.isLoading = true;
		const { days, hours } = this.formGroup.value;
		this.activeModal.close({ days, hours });
		this.isLoading = false;
	}

	initializeDateTimeCounters(): void {
		this.isLoading = true;
		this.daysCounter.value = this.initialDays;
		this.hoursCounter.value = this.initialHours;
		this.formGroup.addControl('days', this.inputsGenerator.generateFormControl(this.daysCounter));
		this.formGroup.addControl('hours', this.inputsGenerator.generateFormControl(this.hoursCounter));
		this.isLoading = false;
	}

	closeModal(): void {
		this.isLoading = true;
		this.activeModal.dismiss();
		this.isLoading = false;
	}
}
