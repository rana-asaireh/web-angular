import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { FormArray, FormBuilder, FormGroup } from '@angular/forms';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { Counter } from '@shared/components/form-inputs/components/counter/counter';
import { ALERT_TYPES } from '@shared/components/alert/alert.component';
import { SalaryScaleLevel } from '@shared/models/salary-scale.model';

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
	@Input() salaryScaleLevels: SalaryScaleLevel[] = [
		{
			name: '',
			order: 0,
			_id: '',
			deleted: false,
			units: [],
		},
	];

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
		label: 'settings.offer_settings.number_of_levels',
		validation: {
			required: true,
		},
		config: {
			isDisabled: true,
			hideTopLabel: true,
		},
	});

	levelName: InputBase<string> = new TextBox({
		key: 'name',
		label: '',
		value: '',
		placeholder: 'settings.org_structure.level_name',
		validation: {
			required: true,
		},
		config: {
			hideTopLabel: true,
		},
	});

	constructor(private inputsGenerator: InputsGeneratorService, private fb: FormBuilder) {}

	ngOnInit(): void {
		this.formGroup.addControl(
			'salaryScaleLevelsCounter',
			this.inputsGenerator.generateFormControl(this.salaryScaleLevelsCounter),
		);
	}

	ngOnChanges(changes: SimpleChanges): void {
		// generate and populate update form
		if (changes?.salaryScaleLevels?.currentValue) {
			this.populateSalaryScaleFormData();
		}
	}

	get levels(): FormArray {
		return this.formGroup.get('levels') as FormArray;
	}

	levelGroup(index: number): FormGroup {
		return this.levels.controls[index] as FormGroup;
	}

	// build and populate update form with data
	populateSalaryScaleFormData(): void {
		if (this.salaryScaleLevels) {
			this.formGroup = this.fb.group({
				salaryScaleLevelsCounter: this.inputsGenerator.generateFormControl(this.salaryScaleLevelsCounter),
				levels: this.fb.array(
					this.salaryScaleLevels.map(() => {
						return new FormGroup({
							name: this.inputsGenerator.generateFormControl(this.name),
						});
					}),
				),
			});

			this.formGroup.controls.salaryScaleLevelsCounter.patchValue(this.levels.length);
			this.levels.patchValue(this.salaryScaleLevels);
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
		this.formGroup.controls.salaryScaleLevelsCounter.patchValue(this.levels.length);
	}

	onSubmit(): void {
		this.formGroup.value.levels.forEach((level: any, index: number) => {
			level.order = index + 1;
			level.id = this.salaryScaleLevels.filter((item: any) => item.order === index + 1)[0]?._id;
		});
		this.formGroup.value.main = false;
		this.formSubmitted.emit(this.formGroup.value);
	}
}
