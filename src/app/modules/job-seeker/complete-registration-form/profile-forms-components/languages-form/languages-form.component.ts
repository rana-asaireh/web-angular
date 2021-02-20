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
import { LanguagesService } from '../../../../admin/dropdown-values/languages/languages.service';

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
		private languagesService: LanguagesService,
	) {}

	ngOnInit(): void {
		this.getLanguagesList();
	}

	// build and populate update form with data
	// populateOrgStructureFormData(changes): void {
	//
	// 	this.formGroup.addControl(
	// 		'languages',
	// 		this.fb.array(
	// 			changes?.sectionFormData?.currentValue.map(() => {
	// 				return new FormGroup({
	// 					language: this.inputsGenerator.generateFormControl(this.language),
	// 				});
	// 			}),
	// 		),
	// 	);
	//
	// 	// this.formGroup.controls.orgLevelsCounter.patchValue(this.levels.length);
	// 	// this.levels.patchValue(this.orgItemDetails.levels);
	// }

	ngOnChanges(changes: SimpleChanges): void {
		console.log(this.languages);

		if (changes?.sectionFormData?.currentValue) {
			console.log(this.formGroup.controls.languages);
			console.log(changes?.sectionFormData?.currentValue);

			// this.removeLanguage(0);
			// this.ref.detectChanges();

			setTimeout(() => {
				changes?.sectionFormData?.currentValue.map((item: any) => {
					this.addNewLanguage();

					console.log(item);
					this.languagesList.push({ language: item.value.language._id, level: item.value.level });
					if (this.formGroup.controls.languages) {
					}
				});

				console.log(this.languagesList);
				this.languages.patchValue(this.languagesList);
			}, 2000);
		} else {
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
		console.log(this.languagesList.length);
		console.log(this.languages.length);
		if (this.languages.length < 3) {
			this.languages.push(
				new FormGroup({
					language: this.inputsGenerator.generateFormControl(this.language),
				}),
			);
		}
	}

	removeLanguage(index: number): void {
		this.languages.removeAt(index);
	}
}
