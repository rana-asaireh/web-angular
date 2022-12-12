import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal, NgbDate } from '@ng-bootstrap/ng-bootstrap';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { Applicant } from '@shared/models/applicant';
import { DynamicInput } from '@shared/models/dynamic-input.model';

@Component({
	selector: 'hyr-update-joining-date',
	templateUrl: './update-joining-date.component.html',
	styleUrls: ['./update-joining-date.component.scss'],
})
export class UpdateJoiningDateComponent {
	@Input() jobItem!: Applicant;
	@Input() allowedJoiningDates!: number[];
	@Output() joiningDateChanged: EventEmitter<any> = new EventEmitter();
	form: FormGroup = new FormGroup({});
	joiningDate: DynamicInput = {
		key: 'joiningDate',
		label: 'job_seeker.joining_date',
		type: INPUT_BUILDER_TYPES.DATE,
		config: {
			markDisabled: (date: NgbDate): boolean => {
				if (!this.allowedJoiningDates?.length) {
					return false;
				}
				return !this.allowedJoiningDates.includes(date.day);
			},
		},
	};

	constructor(public activeModal: NgbActiveModal) {}

	onSubmit(): void {
		this.form.markAllAsTouched();
		if (this.form.value) {
			this.joiningDateChanged.emit(this.form.value);
			this.activeModal.close(this.form.value);
		}
	}
}
