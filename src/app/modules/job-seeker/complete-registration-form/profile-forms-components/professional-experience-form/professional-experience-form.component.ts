import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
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
	priorExperience: InputBase<string | boolean> = new Radio({
		key: 'do_you_have_prior_work_experience',
		value: 'yes',
		label: 'job_seeker.',
		config: {
			hideTopLabel: true,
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
	}

	// get professionalExperiencesForms group control
	get professionalExperiencesForms(): FormGroup {
		return this.formGroup.get('professional_experience') as FormGroup;
	}

	get priorExperienceControl(): FormGroup {
		return this.professionalExperiencesForms.get('do_you_have_prior_work_experience') as FormGroup;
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

	// updatePriorExperience($event: any): void {
	// 	this.priorExperienceControl.patchValue($event.value);
	// 	this.priorExperience.value = $event.value;
	// }

	initializeForm(): void {
		this.formGroup.addControl(
			'professional_experience',
			this.fb.group({
				do_you_have_prior_work_experience: this.inputsGenerator.generateFormControl(this.priorExperience),
				job_by_title: this.inputsGenerator.generateFormControl(this.sector),
				sector_experience: this.inputsGenerator.generateFormControl(this.jobByTitle),
				functional_area: this.inputsGenerator.generateFormControl(this.functionalArea),
				experience_level: this.inputsGenerator.generateFormControl(this.experienceLevel),
				years_of_experience: this.inputsGenerator.generateFormControl(this.yearOfExperience),
				last_month_salary: this.inputsGenerator.generateFormControl(this.lastMonthSalary),
				expected_monthly_salary: this.inputsGenerator.generateFormControl(this.expectedMonthlySalary),
			}),
		);
	}

	// check if should show the field based on the backend
	checkFieldAvailable(fieldName: string): number {
		return this.fieldsList.filter((field: any) => field.name === fieldName).length;
	}
}
