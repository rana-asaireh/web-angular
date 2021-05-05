import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { scrollToFirstInvalidControl } from '@shared/utilities/scroll-to';
import { FormBuilder, FormGroup } from '@angular/forms';

@Component({
	selector: 'hyr-submit-salary-benefits-form',
	templateUrl: './submit-salary-benefits-form.component.html',
	styleUrls: ['./submit-salary-benefits-form.component.scss'],
})
export class SubmitSalaryBenefitsFormComponent implements OnInit {
	constructor(private fb: FormBuilder) {}

	formGroup: FormGroup = new FormGroup({});
	@Output() formSubmitted = new EventEmitter<any>();
	@Input() action = 'create';

	// TODO:: validate actions
	canCreate = true; // should be false
	canUpdate = true; // should be false

	ngOnInit(): void {
		this.initializeForm();
	}

	initializeForm(): void {
		this.formGroup = this.fb.group({
			salaryScaleLevels: this.fb.array([]),
			mainBenefits: this.fb.array([]),
			// mainInfo: this.fb.group({})
		});
	}

	onSubmit(): void {
		this.formGroup.markAllAsTouched();
		scrollToFirstInvalidControl();
		this.formSubmitted.emit(this.formGroup.value);
		console.log(this.formGroup);
		console.log(this.formGroup.value);
	}
}
