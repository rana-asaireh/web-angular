import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { AbstractControl, FormGroup } from '@angular/forms';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { SalaryRange, SalaryScaleLevel } from '@shared/models/salary-scale.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { TranslateService } from '@ngx-translate/core';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { SalaryRangeService } from '../salary-range.service';

@Component({
	selector: 'hyr-submit-salary-range-form',
	templateUrl: './submit-salary-range-form.component.html',
	styleUrls: ['./submit-salary-range-form.component.scss'],
})
export class SubmitSalaryRangeFormComponent implements OnInit, OnChanges {
	@Output() formSubmitted: EventEmitter<any> = new EventEmitter();
	@Input() levels: SalaryScaleLevel[] = [];
	@Input() form: FormGroup = new FormGroup({});
	@Input() salaryRange: SalaryRange | null = null;
	salaryRangeErrorMsg = '';
	salarySliderRange = { from: 0, to: 100000 };
	salaryFrom: InputBase<number> = new TextBox({
		key: 'salaryFrom',
		type: 'number',
		label: 'settings.offer_settings.salary_range_usd',
		placeholder: 'settings.offer_settings.from',
		validation: {
			required: true,
		},
		value: 0,
	});
	salaryTo: InputBase<number> = new TextBox({
		key: 'salaryTo',
		type: 'number',
		label: '',
		placeholder: 'settings.offer_settings.to',
		validation: {
			required: true,
			custom: {
				to: (control: AbstractControl) => {
					if (Number(control.value) < Number(this.form.get('salaryFrom')?.value)) {
						return {
							lessThanFrom: true,
						};
					}
					return null;
				},
			},
		},
		value: 100000,
	});
	levelSchemas: DynamicInput[] = [];
	currentLang = '';

	constructor(
		private inputsGenerator: InputsGeneratorService,
		private currentUserService: CurrentUserService,
		private translate: TranslateService,
		public salaryRangeService: SalaryRangeService,
	) {}

	ngOnInit(): void {
		this.currentLang = this.currentUserService?.getCurrentLanguage()?.toUpperCase();
		this.buildForm();
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes.levels.currentValue) {
			this.buildForm();
			setTimeout(() => {
				if (this.salaryRange) {
					this.populateSalaryRangeData(this.salaryRange);
				}
			});
		} else if (changes.salaryRange.currentValue) {
			setTimeout(() => {
				if (this.salaryRange) {
					this.populateSalaryRangeData(this.salaryRange);
				}
			});
		}
		this.form.get('salaryFrom')?.patchValue(this.salaryFrom.value);
		this.form.get('salaryTo')?.patchValue(this.salaryTo.value);
	}

	generateSalaryScaleLevels(): void {
		this.levelSchemas = this.salaryRangeService.generateSalaryScaleLevels({
			levels: this.levels,
			selectedUnits: this.salaryRange?.units,
			formGroup: this.form,
			controlName: 'units',
		});
		// const levelInputs: DynamicInput[] = [];
		// let isParentLevelHasValue = false;
		// this.levels.forEach((level, index) => {
		// 	const levelKey = this.salaryRangeService.getLevelControlName(level);
		// 	const currentLevelValue = this.salaryRange?.units.find(unit => unit.level === level._id)?._id;
		// 	const canShowCurrentLevelOptions = index === 0 || isParentLevelHasValue;
		// 	const selectedParentLevelUintId = levelInputs?.[index - 1]?.answer?.[0];
		// 	const levelUnitOptions: Option[] = level.units
		// 		.filter(unit => unit.parent === selectedParentLevelUintId || true)
		// 		.map(unit => ({ _id: unit._id || '', option: unit.name || '', label: unit.name || '' }));

		// 	const schema: DynamicInput = {
		// 		key: levelKey,
		// 		label: level.name,
		// 		searchable: true,
		// 		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		// 		options: levelUnitOptions,
		// 		answer: canShowCurrentLevelOptions && currentLevelValue ? [currentLevelValue] : [],
		// 		config: {
		// 			isReadOnly: !canShowCurrentLevelOptions,
		// 		},
		// 		validations: {
		// 			exists: !index,
		// 		},
		// 	};
		// 	isParentLevelHasValue = canShowCurrentLevelOptions && !!currentLevelValue;
		// 	levelInputs.push(schema);
		// });
		// this.levelSchemas = [...levelInputs];
	}
	get salaryScaleLevelsFormGroup(): FormGroup {
		return this.form.get('units') as FormGroup;
	}

	// build and populate update form with data
	buildForm(): void {
		if (this.levels?.length) {
			this.form.addControl('salaryFrom', this.inputsGenerator.generateFormControl(this.salaryFrom));
			this.form.addControl('salaryTo', this.inputsGenerator.generateFormControl(this.salaryTo));
		}
		this.generateSalaryScaleLevels();
		this.salaryRangeErrorMsg = this.translate.instant(
			'settings.dropdown_values.from_value_must_be_less_than_to_value',
			{
				from_value: this.translate.instant('settings.offer_settings.salary_range_from'),
				to_value: this.translate.instant('settings.offer_settings.salary_range_to'),
			},
		);
	}

	populateSalaryRangeData(salaryRange: SalaryRange): void {
		const formData = {
			salaryFrom: salaryRange.range_from,
			salaryTo: salaryRange.range_to,
		};
		this.form.patchValue(formData);
		this.salaryTo.value = formData.salaryTo;
		this.salaryFrom.value = formData.salaryFrom;
		this.salaryFrom.validation = { max: this.salaryTo.value };
		this.salaryTo.validation = {
			min: this.salaryFrom.value,
		};
	}

	onSubmit(): void {
		this.formSubmitted.emit(this.form);
	}

	lengthSliderRangeChanged($event: any): void {
		this.form.get('salaryFrom')?.patchValue($event.from);
		this.form.get('salaryTo')?.patchValue($event.to);
		this.salaryFrom.value = $event.from;
		this.salaryTo.value = $event.to;
		this.salaryTo.validation = {
			min: this.salaryFrom.value,
		};
		this.salaryFrom.validation = { max: this.salaryTo.value };
	}
}
