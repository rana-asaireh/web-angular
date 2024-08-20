import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { FormArray, FormBuilder, FormGroup } from '@angular/forms';
import { Counter } from '@shared/components/form-inputs/components/counter/counter';
import { Radio } from '@shared/components/form-inputs/components/radio/radio';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { REQUISITION_TYPES } from '@shared/constants/jobs';

@Component({
	selector: 'hyr-job-requisition-form',
	templateUrl: './job-requisition-form.component.html',
	styleUrls: ['./job-requisition-form.component.scss'],
})
export class JobRequisitionFormComponent implements OnInit, OnChanges {
	@Input() formGroup!: FormGroup;
	@Input() initialValue: any;
	@Input() disabled = false;
	@Input() isJobPostView = false;
	requisitionType = new Radio({
		key: 'requisition_type',
		label: 'man_power_plan.',
		config: {
			hideTopLabel: true,
			values: Object.values(REQUISITION_TYPES).map((requisitionType: string) => {
				return {
					value: requisitionType,
					label: requisitionType,
				};
			}),
		},
		value: REQUISITION_TYPES.NEW_VACANCY,
		validation: { required: true },
	});

	numberOfApplicants = new Counter({
		key: 'number_of_applicants',
		value: 1,
		label: '',
		validation: {
			required: true,
		},
		config: {
			min: 1,
			isDisabled: true,
		},
	});
	applicantsNamesInputs: InputBase[] = [];
	REQUISITION_TYPES = REQUISITION_TYPES;
	isFormControlsCreated = false;

	constructor(private inputsGenerator: InputsGeneratorService, private fb: FormBuilder) {}

	ngOnInit(): void {
		this.formGroup.addControl(
			this.requisitionType.key,
			this.inputsGenerator.generateFormControl(this.requisitionType),
		);
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes.disabled) {
			if (this.disabled) {
				this.formGroup.get('requisition_type')?.disable();
				this.formGroup.get('number_of_applicants')?.disable();
			}
		}

		if (
			changes?.initialValue?.currentValue &&
			this.initialValue.requisition_type === REQUISITION_TYPES.REPLACEMENT &&
			this.formGroup.getRawValue().requisition_type === REQUISITION_TYPES.REPLACEMENT &&
			!this.isFormControlsCreated
		) {
			this.formGroup.addControl(
				'number_of_applicants',
				this.inputsGenerator.generateFormControl(this.numberOfApplicants),
			);
			this.formGroup.addControl('applicants_names', this.fb.array([]));
			this.initialValue.applicants_names?.forEach(() => {
				this.addApplicant();
			});
			this.isFormControlsCreated = true;
		}
	}

	requisitionTypeChanged(): void {
		if (this.formGroup.value.requisition_type === REQUISITION_TYPES.REPLACEMENT) {
			this.formGroup.addControl(
				'number_of_applicants',
				this.inputsGenerator.generateFormControl(this.numberOfApplicants),
			);
			this.formGroup.addControl('applicants_names', this.fb.array([]));
			this.addApplicant();
			this.isFormControlsCreated = true;
		} else {
			this.formGroup.removeControl('number_of_applicants');
			this.formGroup.removeControl('applicants_names');
			this.applicantsNamesInputs = [];
			this.isFormControlsCreated = false;
		}
	}

	get applicantNamesField(): FormArray {
		return this.formGroup.get('applicants_names') as FormArray;
	}

	get applicantNamesFormGroup(): FormGroup {
		return this.formGroup.get('applicants_names') as FormGroup;
	}

	addApplicant(): void {
		const input: InputBase<string> = new TextBox({
			key: this.applicantsNamesInputs.length + '',
			label: 'man_power_plan.candidate_name',
			placeholder: 'others.enter_v2',
			validation: { required: true },
		});

		this.applicantNamesField.push(this.inputsGenerator.generateFormControl(input));
		this.applicantsNamesInputs.push(input);
	}

	removeLastApplicant(): void {
		this.applicantNamesField.removeAt(this.applicantNamesField.length - 1);
		this.formGroup.get('number_of_applicants')?.patchValue(this.applicantNamesField.length);
		this.applicantsNamesInputs.pop();
	}
}
