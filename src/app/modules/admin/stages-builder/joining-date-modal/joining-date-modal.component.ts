import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal, NgbDate } from '@ng-bootstrap/ng-bootstrap';
import { DynamicInput, SelectedDate } from '@shared/models/dynamic-input.model';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { JoiningDateFieldService } from '@shared/services/joining-date-field.service';
import { generateDateObject } from '@shared/utilities/dates';

@Component({
	selector: 'hyr-joining-date-modal',
	templateUrl: './joining-date-modal.component.html',
	styleUrls: ['./joining-date-modal.component.scss'],
})
export class JoiningDateModalComponent implements OnInit {
	@Input() allowedJoiningDates: number[] = [];
	@Input() selectedJoiningDates: SelectedDate[] = [];
	@Input() isMultiPeriodJoiningDateCalendar = false;
	@Input() formGroup!: FormGroup;
	joiningDates?: DynamicInput;
	modalSchema!: ModalWrapper;

	constructor(public modal: NgbActiveModal, private joiningDateFieldService: JoiningDateFieldService) {}

	ngOnInit(): void {
		this.initilizeJoiningDateField();
		this.initializeModalSchema();
	}

	initializeModalSchema(): void {
		this.modalSchema = {
			title: 'settings.stages_builder.selecting_joining_date',
			submitLabel: 'others.save',
			isHeaderWithBorder: true,
			isSubmitButtonShown: true,
		};
	}

	initilizeJoiningDateField(): void {
		this.joiningDates = this.joiningDateFieldService.generateJoiningDates({
			allowedJoiningDays: this.allowedJoiningDates,
			selectedJoiningDates: this.selectedJoiningDates,
			label: 'settings.stages_builder.select_joining_date',
			key: 'allowed_joining_days',
			isMultiPeriod: this.isMultiPeriodJoiningDateCalendar,
			minDate: generateDateObject(new Date()),
		});
	}

	dateChanged({ date }: { date: NgbDate }) {
		if (!this.joiningDates) {
			return;
		}
		this.joiningDates = this.joiningDateFieldService.joiningDatesChanged({ date, input: this.joiningDates });
	}

	submitForm(): void {
		const selectedDates = Object.values(this.joiningDates?.config?.selectedDates || []);
		const selectedDays = selectedDates.map(date => date.day);
		this.modal.close({
			joiningDates: selectedDates,
			joiningDays: selectedDays,
		});
	}
}
