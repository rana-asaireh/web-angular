import {
	ChangeDetectorRef,
	Component,
	EventEmitter,
	Input,
	OnChanges,
	OnInit,
	Output,
	SimpleChanges,
} from '@angular/core';
import { FormArray, FormBuilder, FormGroup } from '@angular/forms';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { JobSeekerLanguage, Language } from '@shared/models/languages.model';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { ListService } from '../../../../admin/dropdown-values/list/list.service';
import { apiPaths } from '@shared/api-paths';
import { DROPDOWN_VALUES_SECTION_TYPES } from '@shared/constants/inputs';

@Component({
	selector: 'hyr-languages-form',
	templateUrl: './languages-form.component.html',
	styleUrls: ['./languages-form.component.scss'],
})
export class LanguagesFormComponent implements OnInit, OnChanges {
	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() sectionFormData: any;
	languagesList: any = [];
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
		private listService: ListService,
	) {}

	ngOnInit(): void {
		this.getLanguagesList();
	}

	ngOnChanges(changes: SimpleChanges): void {
		// If no already saved languages
		if (!changes?.sectionFormData?.currentValue) {
			this.initializeLanguagesFormArray();
		} else {
			this.formGroup.addControl(
				'languages',
				this.fb.array(
					changes?.sectionFormData?.currentValue?.value
						.filter((item: any) => {
							return item.level;
						})
						?.map((item: any) => {
							this.language?.options?.push({
								id: this.language?.options.length,
								key: item.language._id,
								value: item.language.job_seeker,
							});

							this.languagesList.push({ language: item.language._id, level: item.level });
							return new FormGroup({
								language: this.inputsGenerator.generateFormControl(this.language),
							});
						}),
				),
			);

			this.ref.detectChanges();
			this.languages.patchValue(this.languagesList);
		}
	}

	get languages(): FormArray {
		return this.formGroup.get('languages') as FormArray;
	}

	resetLanguagesList(): void {
		this.languagesList = [];
		this.languages.value.forEach((item: any) => {
			if (item.language) {
				this.languagesList.push(item);
			}
		});

		this.getLanguagesList();
	}

	getLanguagesList(searchQuery: any = ''): void {
		this.listService
			.getList(
				apiPaths.admin.dropdownValues.languages,
				{ name: searchQuery?.data?.term },
				DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
			)
			.subscribe((data: any) => {
				this.languagesList?.forEach((selectedLanguage: any) => {
					data?.docs?.forEach((item: any, index: number) => {
						if (selectedLanguage?.language === item._id) {
							data?.docs?.splice(index, 1);
							return;
						}
					});
				});
				this.fillLanguagesList(data.docs);
			});
	}

	fillLanguagesList(languagesList: Language[]): void {
		this.ref.detectChanges();

		this.language.options = languagesList?.map((language, index) => {
			return {
				id: index,
				key: language._id || '',
				value: language.job_seeker || '',
			};
		});
	}

	languageGroup(index: number): FormGroup {
		return this.languages.controls[index] as FormGroup;
	}

	addNewLanguage(): void {
		if (!this.languages) {
			this.initializeLanguagesFormArray();
		} else {
			this.languages.push(
				new FormGroup({
					language: this.inputsGenerator.generateFormControl(this.language),
				}),
			);
		}
	}

	removeLanguage(index: number): void {
		this.languages.removeAt(index);
		this.resetLanguagesList();
	}

	initializeLanguagesFormArray(): void {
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
	}
}
