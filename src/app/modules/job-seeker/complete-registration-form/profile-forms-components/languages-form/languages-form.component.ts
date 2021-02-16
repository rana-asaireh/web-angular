import { ChangeDetectorRef, Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormArray, FormBuilder, FormGroup } from '@angular/forms';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { JobSeekerLanguage, Language } from '@shared/models/languages.model';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { LanguagesService } from '../../../../admin/dropdown-values/languages/languages.service';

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
	language: InputBase<string> = new Dropdown({
		key: 'language',
		label: '',
		value: '',
		placeholder: 'job_seeker.language_name',
		validation: {
			required: true,
		},
		config: {
			hideTopLabel: true,
			isSearchable: true,
		},
	});
	experienceDegree: InputBase<string> = new TextBox({
		key: 'experienceDegree',
		label: '',
		placeholder: '',
		validation: {
			required: true,
		},
		config: {
			isSearchable: true,
		},
	});

	constructor(
		private inputsGenerator: InputsGeneratorService,
		private fb: FormBuilder,
		private ref: ChangeDetectorRef,
		private languagesService: LanguagesService,
	) {}

	ngOnInit(): void {
		this.formGroup.addControl(
			'languages',
			this.fb.array(
				this.JobSeekerLanguages.map(() => {
					return new FormGroup({
						language: this.inputsGenerator.generateFormControl(this.language),
					});
				}),
			),
		);

		this.getLanguagesList();
	}

	get languages(): FormArray {
		return this.formGroup.get('languages') as FormArray;
	}

	getLanguagesList(searchQuery: any = ''): void {
		this.languagesService
			.getLanguagesList({ name: searchQuery?.data?.term }, 'jobseeker')
			.subscribe((data: any) => {
				this.fillLanguagesList(data.docs);
			});
	}

	fillLanguagesList(languagesList: Language[]): void {
		this.ref.detectChanges();
		this.language.options = languagesList.map((language, index) => {
			return {
				id: index,
				key: language._id,
				value: language.name,
			};
		});
	}

	languageGroup(index: number): FormGroup {
		return this.languages.controls[index] as FormGroup;
	}

	addNewLanguage(): void {
		if (this.languages.length < 3) {
			this.languages.push(
				new FormGroup({
					language: this.inputsGenerator.generateFormControl(this.language),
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
