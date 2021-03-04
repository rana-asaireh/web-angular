import { JobTypesService } from './../services/job-types.service';
import { ChangeDetectorRef, Component, Input, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { DROPDOWN_VALUES_SECTION_TYPES } from '@shared/constants';
import {
	ExperienceLevel,
	FunctionalArea,
	HighestEducation,
	JobType,
	SectorExperience,
} from '@shared/models/profile.model';
import { EducationLevelsService } from 'src/app/modules/admin/dropdown-values/education-levels/education-levels.service';
import { ExperienceLevelsService } from 'src/app/modules/admin/dropdown-values/experience-levels/experience-levels.service';
import { FunctionalAreasService } from 'src/app/modules/admin/dropdown-values/functional-area/functional-areas.service';
import { SectorsService } from 'src/app/modules/admin/dropdown-values/sectors/sectors.service';

@Component({
	selector: 'hyr-professional-information-form',
	templateUrl: './professional-information-form.component.html',
	styleUrls: ['./professional-information-form.component.scss'],
})
export class ProfessionalInformationFormComponent implements OnInit {
	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() fields: any;
	@Input() sectionFormData: any;
	fieldsList = [];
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
	highestEducation: InputBase<string> = new Dropdown({
		key: 'highest_education',
		value: '',
		label: 'job_seeker.highest_education',
		placeholder: 'job_seeker.highest_education',
		options: [],
		config: {
			isSearchable: true,
		},
		validation: {
			required: true,
		},
	});
	jobType: InputBase<string> = new Dropdown({
		key: 'current_job_type',
		value: '',
		label: 'job_seeker.current_job_type',
		placeholder: 'job_seeker.current_job_type',
		options: [],
		config: {
			isSearchable: true,
		},
		validation: {
			required: true,
		},
	});
	noticePeriod: InputBase<string> = new Dropdown({
		key: 'notice_period',
		value: '',
		label: 'job_seeker.notice_period',
		placeholder: 'job_seeker.notice_period',
		options: [
			// hardcoded based on BE team request
			{
				id: 0,
				key: '1 week',
				value: '1 week',
			},
			{
				id: 1,
				key: '2 weeks',
				value: '2 weeks',
			},
			{
				id: 2,
				key: '3 weeks',
				value: '3 weeks',
			},
			{
				id: 3,
				key: '1 month',
				value: '1 month',
			},
			{
				id: 4,
				key: '2 months',
				value: '2 months',
			},
		],
		config: {
			isSearchable: true,
		},
		validation: {
			required: true,
		},
	});
	yearOfExperience: InputBase<string> = new TextBox({
		key: 'years_of_experience',
		value: '',
		type: 'number',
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
	professionalExperiencesValue: any;
	constructor(
		private inputsGenerator: InputsGeneratorService,
		private fb: FormBuilder,
		private sectorsService: SectorsService,
		private experienceLevelsService: ExperienceLevelsService,
		private functionalAreasService: FunctionalAreasService,
		private educationLevelsService: EducationLevelsService,
		private jobTypesService: JobTypesService,
		private ref: ChangeDetectorRef,
	) {}

	ngOnInit(): void {
		this.initializeForm();
	}
	initializeForm(): void {
		this.getSectorsList();
		this.getFunctionalAreasList();
		this.getExperienceLevelsList();
		this.getHighestEducationList();
		this.getJobTypes();
		this.formGroup.addControl(
			'professional_experience',
			this.fb.group({
				current_job_type: this.inputsGenerator.generateFormControl(this.jobType),
				sector_experience: this.inputsGenerator.generateFormControl(this.sector),
				functional_area: this.inputsGenerator.generateFormControl(this.functionalArea),
				experience_level: this.inputsGenerator.generateFormControl(this.experienceLevel),
				years_of_experience: this.inputsGenerator.generateFormControl(this.yearOfExperience),
				last_month_salary: this.inputsGenerator.generateFormControl(this.lastMonthSalary),
				highest_education: this.inputsGenerator.generateFormControl(this.highestEducation),
				expected_monthly_salary: this.inputsGenerator.generateFormControl(this.expectedMonthlySalary),
				notice_period: this.inputsGenerator.generateFormControl(this.noticePeriod),
			}),
		);
		this.ref.detectChanges();
		this.fillFormValues();
	}

	// get professionalExperiencesForms group control
	get professionalExperiencesForms(): FormGroup {
		return this.formGroup.get('professional_experience') as FormGroup;
	}

	fillFormValues(): void {
		if (this.sectionFormData) {
			const data: any[] = [];
			this.sectionFormData.forEach((item: any) => {
				if (this.professionalExperiencesForms.controls[item.name]) {
					if (item.value instanceof Object) {
						data[item.name] = item.value._id;
					} else {
						data[item.name] = item.value;
					}
				}
			});
			this.professionalExperiencesForms.patchValue(data);
		}
	}

	getSectorsList(searchQuery: any = ''): void {
		this.sectorsService
			.getSectorsList({ name: searchQuery?.data?.term }, DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER)
			.subscribe((data: any) => {
				this.sector.options = data.docs.map((item: SectorExperience, index: number) => {
					return {
						id: index,
						value: item.job_seeker,
						key: item._id,
					};
				});
			});
	}

	getHighestEducationList(searchQuery: any = ''): void {
		this.educationLevelsService
			.getEducationLevelsList({ name: searchQuery?.data?.term }, DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER)
			.subscribe((data: any) => {
				this.highestEducation.options = data.docs.map((item: HighestEducation, index: number) => {
					return {
						id: index,
						value: item.job_seeker,
						key: item._id,
					};
				});
			});
	}

	getJobTypes(): void {
		this.jobTypesService.get().subscribe((data: any) => {
			this.jobType.options = data.docs.map((item: JobType, index: number) => {
				return {
					id: index,
					// TODO backend should define job seeker value
					value: item.job_post,
					key: item._id,
				};
			});
		});
	}
	getExperienceLevelsList(searchQuery: any = ''): void {
		this.experienceLevelsService
			.getExperienceLevelsList({ name: searchQuery?.data?.term }, DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER)
			.subscribe((data: any) => {
				this.experienceLevel.options = data.docs.map((item: ExperienceLevel, index: number) => {
					return {
						id: index,
						value: item.job_seeker,
						key: item._id,
					};
				});
			});
	}

	getFunctionalAreasList(searchQuery: any = ''): void {
		this.functionalAreasService
			.getFunctionalAreasList({ name: searchQuery?.data?.term }, DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER)
			.subscribe((data: any) => {
				this.functionalArea.options = data.docs.map((item: FunctionalArea, index: number) => {
					return {
						id: index,
						value: item.job_seeker,
						key: item._id,
					};
				});
			});
	}
}
