import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { Applicant } from '@shared/models/applicant';
import { Datepicker } from '../form-inputs/components/datepicker/datepicker';
import { InputBase } from '../form-inputs/input-base';
import { InputsGeneratorService } from '../form-inputs/services/inputs-generator.service';

@Component({
	selector: 'hyr-update-joining-date',
	templateUrl: './update-joining-date.component.html',
	styleUrls: ['./update-joining-date.component.scss'],
})
export class UpdateJoiningDateComponent implements OnInit {
	@Input() jobItem!: Applicant;
	@Output() joiningDateChanged: EventEmitter<any> = new EventEmitter();
	form: FormGroup = new FormGroup({});
	joiningDate: InputBase<string> = new Datepicker({
		key: 'joiningDate',
		label: 'job_seeker.joining_date',
		validation: {},
		config: {},
	});

	constructor(public activeModal: NgbActiveModal, private inputsGeneratorService: InputsGeneratorService) {}

	ngOnInit(): void {
		if (!this.form.controls.joiningDate) {
			this.form.addControl('joiningDate', this.inputsGeneratorService.generateFormControl(this.joiningDate));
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
