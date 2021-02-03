import { Component, EventEmitter, Input, OnChanges, OnInit, Output } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { InputBase } from '../../../../../../shared/components/form-inputs/input-base';
import { TextBox } from '../../../../../../shared/components/form-inputs/components/text-box/text-box';
import { InputsGeneratorService } from '../../../../../../shared/components/form-inputs/services/inputs-generator.service';
import { Counter } from '../../../../../../shared/components/form-inputs/components/counter/counter';
import { OrgStructure } from '../../../../../../shared/models/org-structure';
import { ALERT_TYPES } from '../../../../../../shared/components/alert/alert.component';

@Component({
	selector: 'hyr-submit-salary-structure-form',
	templateUrl: './submit-salary-structure-form.component.html',
	styleUrls: ['./submit-salary-structure-form.component.scss'],
})
export class SubmitSalaryStructureFormComponent implements OnInit, OnChanges {
	formGroup: FormGroup = new FormGroup({});
	@Output() formSubmitted = new EventEmitter<any>();
	@Input() alertType = ALERT_TYPES.SUCCESS;
	@Input() isLoading = false;
	@Input() errorMsg = '';
	@Input() successMsg = '';
	@Input() orgItemDetails: OrgStructure = {
		name: '',
		levels: [],
		_id: '',
	};

	name: InputBase<string> = new TextBox({
		key: 'name',
		label: '',
		placeholder: '',
		validation: {
			required: true,
		},
	});
	salaryScaleLevelsCounter = new Counter({
		key: 'salaryScaleLevelsCounter',
		value: 1,
		label: '',
		validation: {
			required: true,
		},
		config: {
			isReadOnly: true,
		},
	});

	levelName: InputBase<string> = new TextBox({
		key: 'levelName',
		label: '',
		value: '',
		placeholder: 'Level Name',
		validation: {
			required: true,
		},
		config: {
			hideTopLabel: true,
		},
	});

	constructor(private inputsGenerator: InputsGeneratorService, private fb: FormBuilder) {}

	ngOnInit(): void {}

	ngOnChanges(): void {
		this.formGroup.addControl(
			'salaryScaleLevelsCounter',
			this.inputsGenerator.generateFormControl(this.salaryScaleLevelsCounter),
		);

		// generate and populate update form
		this.populateSalaryScaleFormData();
	}

	get levels(): FormArray {
		return this.formGroup.get('levels') as FormArray;
	}

	levelGroup(index: number): FormGroup {
		return this.levels.controls[index] as FormGroup;
	}

	// build and populate update form with data
	populateSalaryScaleFormData(): void {
		if (this.orgItemDetails.levels) {
			this.formGroup = this.fb.group({
				name: new FormControl(this.orgItemDetails.name),
				salaryScaleLevelsCounter: this.inputsGenerator.generateFormControl(this.salaryScaleLevelsCounter),
				levels: this.fb.array(
					this.orgItemDetails.levels.map(() => {
						return new FormGroup({
							name: this.inputsGenerator.generateFormControl(this.name),
						});
					}),
				),
			});

			this.formGroup.controls.salaryScaleLevelsCounter.patchValue(this.levels.length);
			this.levels.patchValue(this.orgItemDetails.levels);
		}
	}

	addLevel(): void {
		this.levels.push(
			new FormGroup({
				name: this.inputsGenerator.generateFormControl(this.levelName),
			}),
		);
		this.formGroup.controls.salaryScaleLevelsCounter.patchValue(this.levels.length);
	}

	removeLastLevel(): void {
		this.levels.removeAt(this.levels.length - 1);
	}

	onSubmit(): void {
		this.formGroup.value.levels.map((level: any, index: number) => {
			level.order = index + 1;
		});
		this.formGroup.value.main = false;
		this.formSubmitted.emit(this.formGroup.value);
	}
}
