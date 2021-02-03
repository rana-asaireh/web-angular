import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { Dropdown } from 'src/app/shared/components/form-inputs/components/dropdown/dropdown';
import { TextBox } from 'src/app/shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from 'src/app/shared/components/form-inputs/input-base';
import { InputsGeneratorService } from 'src/app/shared/components/form-inputs/services/inputs-generator.service';
import { removeSpaces } from 'src/app/shared/utilities/string';
import { SalaryScaleLevel } from '../../service/salary-scale.model';

@Component({
	selector: 'hyr-submit-salary-range-form',
	templateUrl: './submit-salary-range-form.component.html',
	styleUrls: ['./submit-salary-range-form.component.scss'],
})
export class SubmitSalaryRangeFormComponent implements OnInit, OnChanges {
	constructor(private fb: FormBuilder, private inputsGenerator: InputsGeneratorService) {}

	@Output() levelChanged: EventEmitter<any> = new EventEmitter();

	@Input() levels: SalaryScaleLevel[] = [];
	@Input() form: FormGroup = new FormGroup({});

	salaryFrom: InputBase<string> = new TextBox({
		key: 'name',
		type: 'number',
		label: 'settings.salary_scale.salary_range_usd',
		placeholder: 'settings.salary_scale.from',
		validation: {
			required: true,
		},
	});
	salaryTo: InputBase<string> = new TextBox({
		key: 'name',
		type: 'number',
		label: '',
		placeholder: 'settings.salary_scale.to',
		validation: {
			required: true,
		},
	});

	levelDropdown: InputBase<string> = new Dropdown({
		key: 'level',
		label: '',
		validation: { required: true },
		config: {
			classes: 'w-100',
		},
	});

	levelSchemas: InputBase<string>[] = [];

	ngOnInit(): void {
		this.buildForm();
	}
	ngOnChanges(changes: SimpleChanges): void {
		if (changes.levels.currentValue) {
			this.buildForm();
		}
	}

	// build and populate update form with data
	buildForm(): void {
		if (this.levels) {
			this.form = this.fb.group({
				salaryFrom: new FormControl(this.salaryFrom),
				salaryTo: new FormControl(this.salaryTo),
				levels: this.fb.array(
					this.levels.map(level => {
						return this.getLevelFormInput(level);
					}),
				),
			});

			this.levelSchemas = this.levels.map(level => {
				return new Dropdown({
					key: this.getLevelControlName(level),
					label: level.name,
					validation: { required: true },
					config: {
						classes: 'w-100',
					},
				});
			});
		}
	}
	getLevelFormInput(level: SalaryScaleLevel): FormGroup {
		this.levelDropdown.key = level.name;
		return new FormGroup({
			[this.getLevelControlName(level)]: this.inputsGenerator.generateFormControl(this.levelDropdown),
		});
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

	get levelsControls(): FormArray {
		return this.form.get('levels') as FormArray;
	}

	onSubmit(): void {}
}
