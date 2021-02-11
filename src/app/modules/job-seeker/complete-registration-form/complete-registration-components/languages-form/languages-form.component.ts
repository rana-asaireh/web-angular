import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormArray, FormBuilder, FormGroup } from '@angular/forms';
import { InputBase } from '../../../../../shared/components/form-inputs/input-base';
import { TextBox } from '../../../../../shared/components/form-inputs/components/text-box/text-box';
import { InputsGeneratorService } from '../../../../../shared/components/form-inputs/services/inputs-generator.service';
import { JobSeekerLanguage } from '../../../../../shared/models/languages.model';

@Component({
	selector: 'hyr-languages-form',
	templateUrl: './languages-form.component.html',
	styleUrls: ['./languages-form.component.scss'],
})
export class LanguagesFormComponent implements OnInit {
	@Input() formGroup: FormGroup = new FormGroup({});
	@Output() formSubmitted = new EventEmitter<any>();
	@Input() JobSeekerLanguages: JobSeekerLanguage[] = [
		{
			name: '',
			level: 'beginner',
		},
	];
	languageName: InputBase<string> = new TextBox({
		key: 'languageName',
		label: '',
		value: '',
		placeholder: 'job_seeker.language_name',
		validation: {
			required: true,
		},
		config: {
			hideTopLabel: true,
		},
	});
	experienceDegree: InputBase<string> = new TextBox({
		key: 'experienceDegree',
		label: '',
		placeholder: '',
		validation: {
			required: true,
		},
	});

	constructor(private inputsGenerator: InputsGeneratorService, private fb: FormBuilder) {}

	ngOnInit(): void {
		this.formGroup.addControl(
			'languages',
			this.fb.array(
				this.JobSeekerLanguages.map(() => {
					return new FormGroup({
						name: this.inputsGenerator.generateFormControl(this.languageName),
					});
				}),
			),
		);
	}

	get languages(): FormArray {
		return this.formGroup.get('languages') as FormArray;
	}

	languageGroup(index: number): FormGroup {
		return this.languages.controls[index] as FormGroup;
	}

	addNewLanguage(): void {
		if (this.languages.length < 3) {
			this.languages.push(
				new FormGroup({
					name: this.inputsGenerator.generateFormControl(this.languageName),
				}),
			);
		}
	}

	removeLanguage(index: number): void {
		if (this.languages.length > 1) {
			this.languages.removeAt(index);
		}
	}
}
