import { AfterViewInit, Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal, NgbDate } from '@ng-bootstrap/ng-bootstrap';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { Applicant, JobOffer } from '@shared/models/applicant';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { generateDateObject } from '@shared/utilities/dates';

@Component({
	selector: 'hyr-update-joining-date',
	templateUrl: './update-joining-date.component.html',
	styleUrls: ['./update-joining-date.component.scss'],
})
export class UpdateJoiningDateComponent implements OnInit, AfterViewInit {
	@Input() jobItem!: Applicant;
	@Input() activeOffer: JobOffer | undefined;
	@Output() joiningDateChanged: EventEmitter<any> = new EventEmitter();
	form: FormGroup = new FormGroup({});
	allowedJoiningDates: number[] | undefined = [];
	joiningDate: DynamicInput = {
		key: 'joiningDate',
		label: 'job_seeker.joining_date',
		type: INPUT_BUILDER_TYPES.DATE,
		validations: {
			min: generateDateObject(new Date()),
		},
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

	ngOnInit(): void {
		this.allowedJoiningDates = this.jobItem.job_post.stages_clone.find(
			stage => stage.allowed_joining_days?.length,
		)?.allowed_joining_days;
	}

	ngAfterViewInit(): void {
		if (this.activeOffer) {
			this.form.patchValue({
				joiningDate: generateDateObject(this.activeOffer?.approved_by_jobseeker?.joining_date),
			});
		}
	}

	onSubmit(): void {
		this.form.markAllAsTouched();
		if (this.form.value) {
			this.joiningDateChanged.emit(this.form.value);
			this.activeModal.close(this.form.value);
		}
	}
}
