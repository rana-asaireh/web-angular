import { Component, OnInit } from '@angular/core';
import { FormGroup, FormBuilder, FormArray } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { Counter } from '@shared/components/form-inputs/components/counter/counter';
import { Radio } from '@shared/components/form-inputs/components/radio/radio';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { COPY_JOB_POST_TYPES } from '@shared/constants';

@Component({
	selector: 'hyr-copy-job-post-modal',
	templateUrl: './copy-job-post-modal.component.html',
	styleUrls: ['./copy-job-post-modal.component.scss'],
})
export class CopyJobPostModalComponent implements OnInit {
	formGroup!: FormGroup;
	copyType = new Radio({
		key: 'copy_type',
		label: 'man_power_plan.',
		config: {
			hideTopLabel: true,
			classes: 'align-items-baseline',
			values: [
				{
					value: COPY_JOB_POST_TYPES.NEW_VACANCY,
					label: 'new_vacancy',
				},
				{
					value: COPY_JOB_POST_TYPES.REPLACEMENT,
					label: 'replacement',
				},
			],
		},
        value: COPY_JOB_POST_TYPES.NEW_VACANCY,
		validation: { required: true },
	});

	numberOfVacancies = new Counter({
		key: 'number_of_vacancies',
		value: 1,
		label: '',
		validation: {
			required: true,
		},
		config: {
			isReadOnly: true,
		},
	});

	applicantsNamesInputs: InputBase[] = [];

	constructor(
		private inputsGenerator: InputsGeneratorService,
		public activeModal: NgbActiveModal,
		private fb: FormBuilder,
	) {}

	ngOnInit(): void {
		this.formGroup = this.inputsGenerator.generateFormGroup([this.copyType]);
	}

    setupReplacementCopyForm(isReplacement = false): void {
        if (isReplacement) {
            this.formGroup.addControl(
                'number_of_vacancies',
                this.inputsGenerator.generateFormControl(this.numberOfVacancies),
            );
            this.formGroup.addControl('applicants_names', this.fb.array([]));
            this.addApplicant();
        } else {
            this.formGroup.removeControl('number_of_vacancies');
			this.formGroup.removeControl('applicants_names');
            this.applicantsNamesInputs = [];
        }


    }
	copyJobTypeChanged(event: any): void {
		this.setupReplacementCopyForm(event.value === COPY_JOB_POST_TYPES.REPLACEMENT);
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
            label: 'man_power_plan.applicants_names',
            validation: { required: true },
            config: {
                classes: 'w-100',
                hideTopLabel: true,
            },
        });

		this.applicantNamesField.push(this.inputsGenerator.generateFormControl(input));
		this.applicantsNamesInputs.push(input);
	}

	removeLastApplicant(): void {
		this.applicantNamesField.removeAt(this.applicantNamesField.length - 1);
		this.formGroup.get('number_of_vacancies')?.patchValue(this.applicantNamesField.length);
		this.applicantsNamesInputs.pop();
	}

	submitModal(): void {
		this.formGroup.markAllAsTouched();
        if (this.formGroup.valid) {
			this.activeModal.close(this.formGroup.value);
		}
	}
}
