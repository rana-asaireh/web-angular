import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { AbstractControl, FormControl, FormGroup } from '@angular/forms';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { SalaryRange, SalaryScaleLevel } from '@shared/models/salary-scale.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { removeSpaces } from '@shared/utilities/string';
import { TranslateService } from '@ngx-translate/core';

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

	levelSchemas: Dropdown<{}>[] = [];
	currentLang = '';

	constructor(
		private inputsGenerator: InputsGeneratorService,
		private currentUserService: CurrentUserService,
		private translate: TranslateService,
	) {}

	ngOnInit(): void {
		this.buildForm();
		this.currentLang = this.currentUserService?.getCurrentLanguage()?.toUpperCase();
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

	// build and populate update form with data
	buildForm(): void {
		if (this.levels?.length) {
			this.form.addControl('salaryFrom', this.inputsGenerator.generateFormControl(this.salaryFrom));
			this.form.addControl('salaryTo', this.inputsGenerator.generateFormControl(this.salaryTo));
			this.levels.forEach(level => {
				this.form.addControl(this.getLevelControlName(level), this.getLevelFormInput(level));
			});
			this.levelSchemas = this.levels.map((level, index) => {
				return new Dropdown({
					key: this.getLevelControlName(level),
					label: level.name,
					placeholder: 'others.select',
					config: {
						isDisabled: !!index,
						isSearchable: true,
					},
					options: level.units.map((unit, unitIndex) => {
						return {
							id: unitIndex,
							key: unit._id,
							value: unit.translations[this.currentLang].name || unit.name,
						};
					}),
					validation: {
						required: !index,
					},
				});
			});
		}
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
		this.levels.forEach((level, index) => {
			const levelUnitId = this.salaryRange?.units.find(unit => unit.level === level._id)?._id;
			formData[this.getLevelControlName(level)] = levelUnitId;
			if (
				formData[this.getLevelControlName(level)] &&
				this.levels[index + 1] &&
				this.form.controls[this.getLevelControlName(this.levels[index + 1])]
			) {
				(this.levelSchemas[index + 1].config || {}).isDisabled = false;
			}
		});

		this.form.patchValue(formData);
		this.salaryTo.value = formData.salaryTo;
		this.salaryFrom.value = formData.salaryFrom;
		this.salaryFrom.validation = { max: this.salaryTo.value };
		this.salaryTo.validation = {
			min: this.salaryFrom.value,
		};
	}
	getLevelFormInput(level: SalaryScaleLevel): FormControl {
		const schema = new Dropdown({
			key: this.getLevelControlName(level),
			label: level.name,
		});

		return this.inputsGenerator.generateFormControl(schema);
	}

	getLevelControlName(level: SalaryScaleLevel): string {
		return removeSpaces(level.name) + level.order;
	}
	onSubmit(): void {
		this.formSubmitted.emit(this.form);
	}

	onLevelChanged(index: number): void {
		if (this.levels[index + 1]) {
			if (
				this.form.controls[this.getLevelControlName(this.levels[index])]?.value &&
				this.levelSchemas[index + 1].config
			) {
				(this.levelSchemas[index + 1].config || {}).isDisabled = false;
			} else if (this.levelSchemas[index + 1].config) {
				(this.levelSchemas[index + 1].config || {}).isDisabled = true;
			}
		}
		console.log(index, this.form);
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
