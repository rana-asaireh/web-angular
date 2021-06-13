import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { AbstractControl, FormControl, FormGroup } from '@angular/forms';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { SalaryRange, SalaryRangeUnit, SalaryScaleLevel } from '@shared/models/salary-scale.model';
import { removeSpaces } from '@shared/utilities/string';

@Component({
	selector: 'hyr-submit-salary-range-form',
	templateUrl: './submit-salary-range-form.component.html',
	styleUrls: ['./submit-salary-range-form.component.scss'],
})
export class SubmitSalaryRangeFormComponent implements OnInit, OnChanges {
	constructor(private inputsGenerator: InputsGeneratorService) {}
	@Output() formSubmitted: EventEmitter<any> = new EventEmitter();
	@Input() levels: SalaryScaleLevel[] = [];
	@Input() form: FormGroup = new FormGroup({});
	@Input() salaryRange: SalaryRange | null = null;

	salaryFrom: InputBase<number> = new TextBox({
		key: 'salaryFrom',
		type: 'number',
		label: 'settings.offer_settings.salary_range_usd',
		placeholder: 'settings.offer_settings.from',
		validation: {
			required: true,
		},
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
	});

	levelSchemas: Dropdown<{}>[] = [];

	ngOnInit(): void {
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
	}

	// build and populate update form with data
	buildForm(): void {
		if (this.levels?.length) {
			this.form.addControl('salaryFrom', this.inputsGenerator.generateFormControl(this.salaryFrom));
			this.form.addControl('salaryTo', this.inputsGenerator.generateFormControl(this.salaryTo));
			this.levels.forEach(level => {
				this.form.addControl(this.getLevelControlName(level), this.getLevelFormInput(level));
			});
			this.levelSchemas = this.levels.map(level => {
				return new Dropdown({
					key: this.getLevelControlName(level),
					label: level.name,
					config: {
						classes: 'w-100',
					},
					options: level.units.map((unit, unitIndex) => {
						return {
							id: unitIndex,
							key: unit._id,
							value: unit.name,
						};
					}),
				});
			});

			// TODO:: check for better solution to prevent validation issue appear for numbers
			setTimeout(() => {
				this.levels.forEach(level => {
					this.form.get(this.getLevelControlName(level))?.setValidators(() => {
						return this.oneUnitRequired();
					});
				});
			}, 1000);
		}
	}

	populateSalaryRangeData(salaryRange: SalaryRange): void {
		const formData = {
			salaryFrom: salaryRange.range_from,
			salaryTo: salaryRange.range_to,
		};
		this.levels.forEach((level, index) => {
			const levelUnitId = this.salaryRange?.units[index]?._id;
			formData[this.getLevelControlName(level)] = levelUnitId;
		});

		this.form.patchValue(formData);
		this.filterUnitsBasedOnParents(1);
	}
	getLevelFormInput(level: SalaryScaleLevel): FormControl {
		const schema = new Dropdown({
			key: this.getLevelControlName(level),
			label: level.name,
			config: {
				classes: 'w-100',
			},
		});

		return this.inputsGenerator.generateFormControl(schema);
	}

	getLevelControlName(level: SalaryScaleLevel): string {
		return removeSpaces(level.name) + level.order;
	}

	onLevelChanged(index: number): void {
		for (let i = index + 1; i < this.levels.length; i++) {
			const level = this.levels[i];
			// clear all child units
			this.form.get(this.getLevelControlName(level))?.setValue(null);
		}
		this.filterUnitsBasedOnParents(index);
	}

	filterUnitsBasedOnParents(startingLevel: number): void {
		for (let i = startingLevel || 1; i < this.levels.length; i++) {
			// filter nex level units to be the child of the change one
			this.levelSchemas[i].options = this.levels[i].units
				.filter((unit: SalaryRangeUnit) => {
					return unit.parent === this.form.get(this.getLevelControlName(this.levels[i - 1]))?.value;
				})
				.map((unit, unitIndex) => {
					return {
						id: unitIndex,
						key: unit._id,
						value: unit.name,
					};
				});
		}
	}
	onSubmit(): void {
		this.formSubmitted.emit(this.form);
	}

	oneUnitRequired(): { [key: string]: any } | null {
		if (this.levels?.length) {
			const someHaveValue = this.levels.some(level => {
				return !!this.form.get(this.getLevelControlName(level))?.value;
			});
			if (!someHaveValue) {
				return {
					required: true,
				};
			}
		}
		return null;
	}
}
