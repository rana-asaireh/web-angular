import { Component, Input, OnInit } from '@angular/core';
import { AbstractControl, FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { apiPaths } from '@shared/api-paths';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { DROPDOWN_VALUES_SECTION_TYPES } from '@shared/constants';
import { JobPostField } from '@shared/models/job-post.model';
import { Subject } from 'rxjs';
import { BenefitsService } from 'src/app/modules/admin/dropdown-values/benifts/benefits.service';
import { CountriesAndCitiesService } from 'src/app/modules/admin/dropdown-values/countries-and-cities/countries-and-cities.service';
import { ExperienceLevelsService } from 'src/app/modules/admin/dropdown-values/experience-levels/experience-levels.service';
import { FunctionalAreasService } from 'src/app/modules/admin/dropdown-values/functional-area/functional-areas.service';
import { GendersService } from 'src/app/modules/admin/dropdown-values/genders/genders.service';
import { LanguagesService } from 'src/app/modules/admin/dropdown-values/languages/languages.service';
import { ListService } from 'src/app/modules/admin/dropdown-values/list/list.service';
import { MaritalStatusesService } from 'src/app/modules/admin/dropdown-values/marital-status/marital-statuses.service';
import { SectorsService } from 'src/app/modules/admin/dropdown-values/sectors/sectors.service';
import { SkillsService } from 'src/app/modules/admin/dropdown-values/skills/skills.service';
import { VisaStatusesService } from 'src/app/modules/admin/dropdown-values/visa-status/visa-statuses.service';
import { JobPostFieldService } from '../job-post-field/job-post-field.service';

@Component({
	selector: 'hyr-extra-details-fields',
	templateUrl: './extra-details-fields.component.html',
	styleUrls: ['./extra-details-fields.component.scss'],
})
export class ExtraDetailsFieldsComponent implements OnInit {
	@Input() extraDetailsFormGroup: FormGroup = new FormGroup({});
	extraDetailsFields: JobPostField[] = [
		{
			key: 'jobType',
			label: 'job_type',
			classes: 'col-3 mt-3',
			options: [],
			dropDownSearch: (event: any) => {
				this.loadJobTypes(event.data.term);
			},
			dropdownChanged: (event: any) => {
				// here we need to load cities for selected country
				this.loadJobTypes(event.id);
			},
			validation: { required: true },
		},
		{ key: 'jobStartDate', label: 'job_start_date', classes: 'col-3 mt-3', validation: { required: true } },
		{ key: 'jobExpiryDate', label: 'job_expiry_date', classes: 'col-3 mt-3', validation: { required: true } },
		{
			key: 'countryOfTheJob',
			label: 'country_of_the_job',
			classes: 'col-3 mt-3',
			options: [],
			dropDownSearch: (event: any) => {
				this.loadCountries('countryOfTheJob', event.data.term);
			},
			dropdownChanged: (event: any) => {
				// here we need to load cities for selected country
				this.selectedCountry = event.id;
				this.loadCountryCities(event.id);
			},
			validation: { required: true },
		},
		{
			key: 'cityOfTheJob',
			label: 'city_of_the_job',
			classes: 'col-3 mt-3',
			dropDownSearch: (event: any) => {
				this.loadCountryCities(event.data.term);
			},
			// its important to define options here so the field take it when you edit on it
			options: [],
			validation: { required: true },
		},
		{
			key: 'sector',
			label: 'sector',
			classes: 'col-3 mt-3',
			options: [],
			dropDownSearch: (event: any) => {
				this.loadSectors(event.data.term);
			},
			validation: { required: true },
		},
		{
			key: 'functionalArea',
			label: 'functional_area',
			classes: 'col-3 mt-3',
			dropDownSearch: (event: any) => {
				this.loadSectors(event.data.term);
			},
			options: [],
			validation: { required: true },
		},
		{
			key: 'minimumEducation',
			label: 'minimum_education',
			classes: 'col-3 mt-3',
			options: [],
			dropDownSearch: (event: any) => {
				this.loadMinimumEducation(event.data.term);
			},
			validation: { required: true },
		},
		{ key: 'numberOfVacancies', label: 'number_of_vacancies', classes: 'col-3 mt-3' },
		{
			groupLabel: 'years_of_experience',
			groupClasses: 'col-3 mt-3',
			children: [
				{ classes: 'col-6', key: 'yearsOfExperienceFrom' },
				{ classes: 'col-6', key: 'yearsOfExperienceTo' },
			],
			validation: { required: true },
		},
		{
			classes: 'col-3 mt-3',
			key: 'experienceLevel',
			label: 'experience_level',
			options: [],
			dropDownSearch: (event: any) => {
				this.loadExperienceLevels(event.data.term);
			},
			validation: { required: true },
		},
		{
			groupLabel: 'expected_monthly_salary',
			groupClasses: 'col-3 mt-3',
			children: [
				{
					classes: 'col-6',
					key: 'expectedMonthlySalaryFrom',
					placeHolder: 'expected_monthly_salary_from',
					validation: { required: true },
				},
				{
					classes: 'col-6',
					key: 'expectedMonthlySalaryTo',
					placeHolder: 'expected_monthly_salary_to',
					validation: { required: true },
				},
			],
		},
		{
			groupLabel: 'joining_date',
			groupClasses: 'col-3 mt-3',
			children: [
				{ classes: 'col-6', key: 'joiningDate' },
				{ classes: 'col-6 d-flex align-items-center', key: 'immediately' },
			],
		},
		{
			classes: 'col-12 mt-3',
			key: 'skills',
			label: 'skills',
			// its important to define options here so the field take it when you edit on it
			options: [],
			dropDownSearch: (event: any) => {
				this.loadSkills(event.data.term);
			},
			configs: {
				multiple: true,
			},
			validation: { required: true },
		},

		{
			classes: 'col-6 mt-3',
			key: 'languagesKnown',
			label: 'languages_known',
			// its important to define options here so the field take it when you edit on it
			options: [],
			dropDownSearch: (event: any) => {
				this.loadLanguages(event.data.term);
			},
			configs: {
				multiple: true,
			},
			validation: { required: true },
		},
		{
			classes: 'col-3 mt-3',
			key: 'visaStatus',
			label: 'visa_status',
			// its important to define options here so the field take it when you edit on it
			options: [],
			dropDownSearch: (event: any) => {
				this.loadVisaStatus(event.data.term);
			},
			validation: { required: true },
		},
		{
			classes: 'col-3 mt-3',
			key: 'nationalities',
			label: 'nationalities',
			// its important to define options here so the field take it when you edit on it
			options: [],
			dropDownSearch: (event: any) => {
				this.loadCountries(event.data.term, 'nationalities');
			},
			configs: {
				multiple: true,
			},
			validation: { required: true },
		},
		{
			classes: 'col-3 mt-3',
			key: 'drivingLicense',
			label: 'driving_license',
			configs: {
				hideTopLabel: true,
			},
		},
		{
			classes: 'col-3 mt-3',
			key: 'country',
			label: 'country',
			// its important to define options here so the field take it when you edit on it
			options: [],
			dropDownSearch: (event: any) => {
				this.loadCountries('country', event.data.term);
			},
			validation: { required: true },
		},
		{
			classes: 'col-3 mt-3',
			key: 'gender',
			label: 'gender',
			// its important to define options here so the field take it when you edit on it
			options: [],
			dropDownSearch: (event: any) => {
				this.loadGender(event.data.term);
			},
			validation: { required: true },
		},
		{
			classes: 'col-3 mt-3',
			key: 'martialStatus',
			label: 'martial_status',
			// its important to define options here so the field take it when you edit on it
			options: [],
			dropDownSearch: (event: any) => {
				this.loadMartialStatuses(event.data.term);
			},
			validation: { required: true },
		},
	];
	internalHiringFields: JobPostField[] = [
		{
			classes: 'col-12 mt-3',
			key: 'internalHiring',
			label: 'internal_hiring',
			configs: {
				multiple: true,
				hideTopLabel: true,
				values: [
					{
						value: true,
						label: 'yes',
					},
					{
						value: false,
						label: 'no',
					},
				],
			},
		},
	];
	assessmentTestForCandidatesFields: JobPostField[] = [
		{
			classes: 'col-6 mt-3',
			key: 'assessmentTestForCandidatesFlag',
			label: 'assessment_test_for_candidates',
			configs: {
				hideTopLabel: true,
				values: [
					{
						value: true,
						label: 'yes',
					},
					{
						value: false,
						label: 'no',
					},
				],
			},
		},
		{
			classes: 'col-6 mt-3',
			key: 'assessmentTestForCandidates',
			label: '',
			// its important to define options here so the field take it when you edit on it
			options: [],
			dropDownSearch: (event: any) => {
				this.loadAssessmentTestForCandidates(event.data.term);
			},
			configs: {
				multiple: true,
				hideTopLabel: true,
				values: [
					{
						value: true,
						label: 'yes',
					},
					{
						value: false,
						label: 'no',
					},
				],
			},
		},
	];
	countryChangeSubject: Subject<string> = new Subject<string>();
	selectedCountry = '';
	benefitsCheckBoxes: Checkbox[] = [];
	selectionCriteria: JobPostField[] = [
		{
			classes: 'col-3 mt-3',
			key: 'criteriaApplicantLocation',
			configs: {
				hideTopLabel: true,
			},
		},
		{
			classes: 'col-3 mt-3',
			key: 'criteriaAge',
			configs: {
				hideTopLabel: true,
			},
		},
		{
			classes: 'col-3 mt-3',
			key: 'criteriaApplicantCity',
			configs: {
				hideTopLabel: true,
			},
		},
		{
			classes: 'col-3 mt-3',
			key: 'criteriaYearOfExperience',
			configs: {
				hideTopLabel: true,
			},
		},
		{
			classes: 'col-3 mt-3',
			key: 'criteriaApplicantNationality',
			configs: {
				hideTopLabel: true,
			},
		},
		{
			classes: 'col-3 mt-3',
			key: 'criteriaExperienceLevel',
			configs: {
				hideTopLabel: true,
			},
		},
		{
			classes: 'col-3 mt-3',
			key: 'criteriaGender',
			configs: {
				hideTopLabel: true,
			},
		},
		{
			classes: 'col-3 mt-3',
			key: 'criteriaLanguage',
			configs: {
				hideTopLabel: true,
			},
		},
	];
	constructor(
		public jobPostFieldService: JobPostFieldService,
		private countriesAndCitiesService: CountriesAndCitiesService,
		private sectorsService: SectorsService,
		private functionalAreasService: FunctionalAreasService,
		private experienceLevelsService: ExperienceLevelsService,
		private skillsService: SkillsService,
		private languagesService: LanguagesService,
		private visaStatusesService: VisaStatusesService,
		private gendersService: GendersService,
		private martialStatusService: MaritalStatusesService,
		private benefitsService: BenefitsService,
		private inputsGeneratorService: InputsGeneratorService,
		private listService: ListService,
		private formBuilder: FormBuilder,
	) {}

	ngOnInit(): void {
		// load dropdown values
		this.loadCountries('countryOfTheJob');
		this.loadCountries('country');
		this.loadCountries('nationalities');
		this.loadSectors();
		this.loadFunctionalArea();
		this.loadExperienceLevels();
		this.loadSkills();
		this.loadLanguages();
		this.loadVisaStatus();
		this.loadGender();
		this.loadMartialStatuses();
		this.loadAssessmentTestForCandidates();
		this.loadBenefits();
		this.loadJobTypes();
		this.loadMinimumEducation();

		// add jobDescription and jobRequirements
		this.extraDetailsFormGroup.addControl('jobDescription', new FormControl(''));
		this.extraDetailsFormGroup.addControl('jobRequirements', new FormControl(''));
	}

	loadCountries(fieldName: string, term?: string): void {
		this.countriesAndCitiesService
			.getCountriesList({ name: term }, DROPDOWN_VALUES_SECTION_TYPES.JOB_POST)
			.subscribe(response => {
				this.populateDropdownValues(response, fieldName);
			});
	}

	loadCountryCities(country: string, term?: string): void {
		if (country) {
			this.countriesAndCitiesService
				.getCitiesList({ name: term }, country, DROPDOWN_VALUES_SECTION_TYPES.JOB_POST)
				.subscribe(response => {
					this.populateDropdownValues(response, 'cityOfTheJob');
				});
		} else {
			this.populateDropdownValues({ docs: [] }, 'cityOfTheJob');
		}
	}
	loadSectors(term?: string): void {
		this.sectorsService
			.getSectorsList({ name: term }, DROPDOWN_VALUES_SECTION_TYPES.JOB_POST)
			.subscribe(response => {
				this.populateDropdownValues(response, 'sector');
			});
	}
	loadFunctionalArea(term?: string): void {
		this.functionalAreasService
			.getFunctionalAreasList({ name: term }, DROPDOWN_VALUES_SECTION_TYPES.JOB_POST)
			.subscribe(response => {
				this.populateDropdownValues(response, 'functionalArea');
			});
	}
	loadExperienceLevels(term?: string): void {
		this.experienceLevelsService
			.getExperienceLevelsList({ name: term }, DROPDOWN_VALUES_SECTION_TYPES.JOB_POST)
			.subscribe(response => {
				this.populateDropdownValues(response, 'experienceLevel');
			});
	}
	loadSkills(term?: string): void {
		this.skillsService.getSkillsList({ name: term }, DROPDOWN_VALUES_SECTION_TYPES.JOB_POST).subscribe(response => {
			this.populateDropdownValues(response, 'skills');
		});
	}
	loadGender(term?: string): void {
		this.gendersService
			.getGendersList({ name: term }, DROPDOWN_VALUES_SECTION_TYPES.JOB_POST)
			.subscribe(response => {
				this.populateDropdownValues(response, 'gender');
			});
	}
	loadLanguages(term?: string): void {
		this.languagesService
			.getLanguagesList({ name: term }, DROPDOWN_VALUES_SECTION_TYPES.JOB_POST)
			.subscribe(response => {
				this.populateDropdownValues(response, 'languagesKnown');
			});
	}
	loadVisaStatus(term?: string): void {
		this.visaStatusesService
			.getVisaStatusesList({ name: term }, DROPDOWN_VALUES_SECTION_TYPES.JOB_POST)
			.subscribe(response => {
				this.populateDropdownValues(response, 'visaStatus');
			});
	}
	loadMartialStatuses(term?: string): void {
		this.martialStatusService
			.getMaritalStatusesList({ name: term }, DROPDOWN_VALUES_SECTION_TYPES.JOB_POST)
			.subscribe(response => {
				this.populateDropdownValues(response, 'martialStatus');
			});
	}
	loadJobTypes(term?: string): void {
		this.listService
			.getList(apiPaths.admin.dropdownValues.job_types, { name: term }, DROPDOWN_VALUES_SECTION_TYPES.JOB_POST)
			.subscribe(response => {
				this.populateDropdownValues(response, 'jobType');
			});
	}
	loadMinimumEducation(term?: string): void {
		this.listService
			.getList(
				apiPaths.admin.dropdownValues.educationLevels,
				{ name: term },
				DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
			)
			.subscribe(response => {
				this.populateDropdownValues(response, 'minimumEducation');
			});
	}
	loadAssessmentTestForCandidates(term?: string): void {
		console.log(term);
		// TODO: Load Assessment Test For Candidates
	}

	loadBenefits(term?: string): void {
		this.benefitsService
			.getBenefitsList(
				{
					name: term,
				},
				DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
			)
			.subscribe(response => {
				const benefitsControls = {};
				response.docs.forEach((benefit, index) => {
					this.benefitsCheckBoxes.push(
						new Checkbox({
							key: benefit._id,
							label: `${benefit.job_post}`,
							value: false,
							config: {
								hideTopLabel: true,
								isCard: true,
								withImage: true,
								image: benefit.icon,
								classes: 'benefit-box',
							},
						}),
					);
					benefitsControls[benefit._id] = this.inputsGeneratorService.generateFormControl(
						this.benefitsCheckBoxes[index],
					);
				});
				this.extraDetailsFormGroup.addControl('benefitsFormGroup', this.formBuilder.group(benefitsControls));
			});
	}

	get benefitsFormGroup(): FormGroup {
		return this.extraDetailsFormGroup.controls.benefitsFormGroup as FormGroup;
	}

	populateDropdownValues(response: any, fieldName: string): void {
		const fieldIndex = this.extraDetailsFields.findIndex(field => {
			return field.key === fieldName;
		});
		if (fieldIndex >= 0 && this.extraDetailsFields[fieldIndex].options) {
			this.extraDetailsFields[fieldIndex].options?.splice(
				0,
				this.extraDetailsFields[fieldIndex].options?.length || 0,
				...response.docs.map((fieldObject: any, index: number) => {
					return {
						id: index,
						key: fieldObject._id,
						value: fieldObject.job_post,
					};
				}),
			);
		}
	}

	dropdownChanged(event: any, field: JobPostField): void {
		if (typeof field.dropdownChanged === 'function') {
			field.dropdownChanged(event);
		}
	}
	dropDownSearch(event: any, field: JobPostField): void {
		if (typeof field.dropDownSearch === 'function') {
			field.dropDownSearch(event);
		}
	}

	jobDescriptionChanged(event: string): void {
		this.jobDescription.setValue(event);
	}

	get jobDescription(): AbstractControl {
		return this.extraDetailsFormGroup.controls.jobDescription;
	}

	jobRequirementsChanged(event: string): void {
		this.jobRequirements.setValue(event);
	}
	get jobRequirements(): AbstractControl {
		return this.extraDetailsFormGroup.controls.jobRequirements;
	}
}
