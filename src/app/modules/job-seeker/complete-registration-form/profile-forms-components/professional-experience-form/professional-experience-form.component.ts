import { ChangeDetectorRef, Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { Radio } from '@shared/components/form-inputs/components/radio/radio';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { SectorsService } from '../../../../admin/dropdown-values/sectors/sectors.service';
import { Sector } from '@shared/models/sectors.model';
import { ExperienceLevelsService } from '../../../../admin/dropdown-values/experience-levels/experience-levels.service';
import { FunctionalAreasService } from '../../../../admin/dropdown-values/functional-area/functional-areas.service';
import { FunctionalArea } from '@shared/models/functional-areas.model';
import { ExperienceLevel } from '@shared/models/experience-levels.model';

@Component({
	selector: 'hyr-professional-experience-form',
	templateUrl: './professional-experience-form.component.html',
	styleUrls: ['./professional-experience-form.component.scss'],
})
export class ProfessionalExperienceFormComponent implements OnInit, OnChanges {
	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() fields: any;
	@Input() sectionFormData: any;
	fieldsList = [];
	professionalExperiencesValue: any;
	priorExperience: InputBase<string | boolean> = new Radio({
		key: 'prior_work_experience',
		value: true,
		label: 'job_seeker.',
		config: {
			hideTopLabel: true,
			values: [
				{ value: true, label: 'yes' },
				{ value: false, label: 'no' },
			],
		},
		validation: {
			required: true,
		},
	});
	sector: InputBase<string> = new Dropdown({
		key: 'sector_experience',
		value: '',
		label: 'job_seeker.sector_experience',
		placeholder: 'job_seeker.select',
		options: [],
		config: {
			isSearchable: true,
		},
		validation: {
			required: true,
		},
	});
	functionalArea: InputBase<string> = new Dropdown({
		key: 'functional_area',
		value: '',
		label: 'job_seeker.functional_area',
		placeholder: 'job_seeker.select',
		options: [],
		config: {
			isSearchable: true,
		},
		validation: {
			required: true,
		},
	});
	experienceLevel: InputBase<string> = new Dropdown({
		key: 'experience_level',
		value: '',
		label: 'job_seeker.experience_level',
		placeholder: 'job_seeker.select',
		options: [],
		config: {
			isSearchable: true,
		},
		validation: {
			required: true,
		},
	});
	jobByTitle: InputBase<string> = new TextBox({
		key: 'job_by_title',
		value: '',
		label: 'job_seeker.job_by_title',
		placeholder: 'job_seeker.enter_job_title',
		validation: {
			required: true,
		},
	});
	yearOfExperience: InputBase<string> = new TextBox({
		key: 'years_of_experience',
		value: '',
		label: 'job_seeker.year_of_experience',
		placeholder: 'job_seeker.please_enter_your_total_years_of_experience',
		validation: {
			required: true,
		},
	});
	lastMonthSalary: InputBase<string> = new TextBox({
		key: 'last_month_salary',
		value: '',
		label: 'job_seeker.last_month_salary',
		placeholder: 'job_seeker.last_month_salary',
		validation: {
			required: true,
		},
	});
	expectedMonthlySalary: InputBase<string> = new TextBox({
		key: 'expected_monthly_salary',
		value: '',
		label: 'job_seeker.expected_monthly_salary',
		placeholder: 'job_seeker.expected_monthly_salary',
		validation: {
			required: true,
		},
	});

	constructor(
		private inputsGenerator: InputsGeneratorService,
		private fb: FormBuilder,
		private sectorsService: SectorsService,
		private experienceLevelsService: ExperienceLevelsService,
		private functionalAreasService: FunctionalAreasService,
		private ref: ChangeDetectorRef,
	) {}

	ngOnInit(): void {
		this.initializeForm();
		this.getSectorsList();
		this.getExperienceLevelsList();
		this.getFunctionalAreasList();
	}

	ngOnChanges(changes: SimpleChanges): void {
		// fill fields from the api
		if (changes?.fields?.currentValue) {
			this.fieldsList = changes.fields.currentValue;
		}
		if (changes?.sectionFormData?.currentValue) {
			this.professionalExperiencesValue = changes?.sectionFormData?.currentValue;
		}

		// prefilled the value
		// if (changes.sectionFormData?.currentValue && this.priorExperienceControl) {
		//     debugger
		//     console.log(changes.sectionFormData?.currentValue[0]?.value)
		//
		// }
	}

	// get professionalExperiencesForms group control
	get professionalExperiencesForms(): FormGroup {
		return this.formGroup.get('professional_experience') as FormGroup;
	}

	get priorExperienceControl(): FormGroup {
		return this.professionalExperiencesForms.get('prior_work_experience') as FormGroup;
	}

	getSectorsList(searchQuery: any = ''): void {
		this.sectorsService.getSectorsList({ name: searchQuery?.data?.term }, 'jobseeker').subscribe((data: any) => {
			this.fillSectorsList(data.docs);
		});
	}

	getExperienceLevelsList(searchQuery: any = ''): void {
		this.experienceLevelsService
			.getExperienceLevelsList({ name: searchQuery?.data?.term }, 'jobseeker')
			.subscribe((data: any) => {
				this.fillExperienceLevelsList(data.docs);
			});
	}

	getFunctionalAreasList(searchQuery: any = ''): void {
		this.functionalAreasService
			.getFunctionalAreasList({ name: searchQuery?.data?.term }, 'jobseeker')
			.subscribe((data: any) => {
				this.fillFunctionalAreasList(data.docs);
			});
	}

	fillSectorsList(sectorsList: Sector[]): void {
		this.sector.options = sectorsList.map((sector, index) => {
			return {
				id: index,
				key: sector._id,
				value: sector.name,
			};
		});
	}

	fillExperienceLevelsList(experienceLevelList: ExperienceLevel[]): void {
		this.experienceLevel.options = experienceLevelList.map((experienceLevel, index) => {
			return {
				id: index,
				key: experienceLevel._id,
				value: experienceLevel.name,
			};
		});
	}

	fillFunctionalAreasList(functionalAreaList: FunctionalArea[]): void {
		this.functionalArea.options = functionalAreaList.map((functionalArea, index) => {
			return {
				id: index,
				key: functionalArea._id,
				value: functionalArea.name,
			};
		});
	}

	initializeForm(): void {
		this.formGroup.addControl(
			'professional_experience',
			this.fb.group({
				prior_work_experience: this.inputsGenerator.generateFormControl(this.priorExperience),
				job_by_title: this.inputsGenerator.generateFormControl(this.sector),
				sector_experience: this.inputsGenerator.generateFormControl(this.jobByTitle),
				functional_area: this.inputsGenerator.generateFormControl(this.functionalArea),
				experience_level: this.inputsGenerator.generateFormControl(this.experienceLevel),
				years_of_experience: this.inputsGenerator.generateFormControl(this.yearOfExperience),
				last_month_salary: this.inputsGenerator.generateFormControl(this.lastMonthSalary),
				expected_monthly_salary: this.inputsGenerator.generateFormControl(this.expectedMonthlySalary),
			}),
		);

		this.ref.detectChanges();
		this.fillFormValues();
	}

	fillFormValues(): void {
		if (this.professionalExperiencesValue) {
			this.professionalExperiencesValue.map((item: any) => {
				if (this.professionalExperiencesForms.controls[item.name]) {
					// if dropdown
					if (this.getFieldValue(item.name)?._id) {
						// if selected option not available in response page then push it
						if (item.name === 'sector_experience') {
							this.sector.options?.push({
								id: this.sector?.options.length,
								key: this.getFieldValue(item.name)?._id,
								value: this.getFieldValue(item.name)?.name,
							});
						} else if (item.name === 'functional_area') {
							this.functionalArea.options?.push({
								id: this.functionalArea?.options.length,
								key: this.getFieldValue(item.name)?._id,
								value: this.getFieldValue(item.name)?.name,
							});
						}

						this.professionalExperiencesForms.controls[item.name].patchValue(
							this.getFieldValue(item.name)._id,
						);
					} else if (item.name === 'prior_work_experience') {
						this.priorExperienceControl.patchValue(this.getFieldValue(item.name));
					} else {
						this.professionalExperiencesForms.controls[item.name].patchValue(this.getFieldValue(item.name));
					}
				}
			});
		}
	}

	// check if should show the field based on the backend
	checkFieldAvailable(fieldName: string): number {
		return this.fieldsList.filter((field: any) => field.name === fieldName).length;
	}

	getFieldValue(fieldName: string): any {
		const fieldData = this.sectionFormData.filter((field: any) => field.name === fieldName);

		if (fieldData) {
			return fieldData[0]?.value;
		}
		return '';
	}
}
