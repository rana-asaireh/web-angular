import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { Dropdown } from 'src/app/shared/components/form-inputs/components/dropdown/dropdown';
import { TextBox } from 'src/app/shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from 'src/app/shared/components/form-inputs/input-base';
import { InputsGeneratorService } from 'src/app/shared/components/form-inputs/services/inputs-generator.service';
import { SalaryRange, SalaryScaleLevel } from 'src/app/shared/models/salary-scale.model';
import { removeSpaces } from 'src/app/shared/utilities/string';

@Component({
	selector: 'hyr-submit-salary-range-form',
	templateUrl: './submit-salary-range-form.component.html',
	styleUrls: ['./submit-salary-range-form.component.scss'],
})
export class SubmitSalaryRangeFormComponent implements OnInit, OnChanges {
	constructor(private inputsGenerator: InputsGeneratorService) {}

	@Output() levelChanged: EventEmitter<any> = new EventEmitter();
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
		value: this.salaryRange?.range_from,
	});
	salaryTo: InputBase<number> = new TextBox({
		key: 'salaryTo',
		type: 'number',
		label: '',
		placeholder: 'settings.offer_settings.to',
		validation: {
			required: true,
		},
		value: this.salaryRange?.range_to,
	});

	levelSchemas: InputBase<string>[] = [];

	ngOnInit(): void {
		this.buildForm();
	}
	ngOnChanges(changes: SimpleChanges): void {
		if (changes.levels.currentValue) {
			this.buildForm();
		} else if (changes.salaryRange.currentValue) {
			this.buildForm();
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
			this.levelSchemas = this.levels.map((level, index) => {
				return new Dropdown({
					key: this.getLevelControlName(level),
					label: level.name,
					validation: { required: true },
					config: {
						classes: 'w-100',
					},
					options: level.units.map((unit, index) => {
						return {
							id: index,
							key: unit._id,
							value: unit.name,
						};
					}),
					value: this.salaryRange?.units[index]._id,
				});
			});
		}
	}
	getLevelFormInput(level: SalaryScaleLevel): FormControl {
		const schema = new Dropdown({
			key: this.getLevelControlName(level),
			label: level.name,
			validation: { required: true },
			config: {
				classes: 'w-100',
			},
		});

		return this.inputsGenerator.generateFormControl(schema);
	}

	getLevelControlName(level: SalaryScaleLevel): string {
		return removeSpaces(level.name) + level.order;
	}

	onLevelChanged(level: InputBase<string>, event: string): void {
		this.levelChanged.emit({
			level,
			event,
		});
	}
	onSubmit(): void {
		this.formSubmitted.emit(this.form);
	}
}
