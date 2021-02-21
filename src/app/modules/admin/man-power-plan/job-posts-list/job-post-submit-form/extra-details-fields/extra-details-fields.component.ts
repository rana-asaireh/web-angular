import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { DROPDOWN_VALUES_SECTION_TYPES } from '@shared/constants';
import { JobPostField } from '@shared/models/job-post.model';
import { Subject } from 'rxjs';
import { CountriesAndCitiesService } from 'src/app/modules/admin/dropdown-values/countries-and-cities/countries-and-cities.service';
import { ExperienceLevelsService } from 'src/app/modules/admin/dropdown-values/experience-levels/experience-levels.service';
import { FunctionalAreasService } from 'src/app/modules/admin/dropdown-values/functional-area/functional-areas.service';
import { GendersService } from 'src/app/modules/admin/dropdown-values/genders/genders.service';
import { LanguagesService } from 'src/app/modules/admin/dropdown-values/languages/languages.service';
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
	extraDetailsFields: JobPostField[] = [
		{ key: 'jobType', label: 'jobType', classes: 'col-3 mt-3' },
		{ key: 'jobStartDate', label: 'jobStartDate', classes: 'col-3 mt-3' },
		{ key: 'jobExpiryDate', label: 'jobExpiryDate', classes: 'col-3 mt-3' },
		{
			key: 'countryOfTheJob',
			label: 'countryOfTheJob',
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
		},
		{
			key: 'cityOfTheJob',
			label: 'cityOfTheJob',
			classes: 'col-3 mt-3',
			dropDownSearch: (event: any) => {
				this.loadCountryCities(event.data.term);
			},
			// its important to define options here so the field take it when you edit on it
			options: [],
		},
		{
			key: 'sector',
			label: 'sector',
			classes: 'col-3 mt-3',
			dropDownSearch: (event: any) => {
				this.loadSectors(event.data.term);
			},
		},
		{
			key: 'functionalArea',
			label: 'functionalArea',
			classes: 'col-3 mt-3',
			dropDownSearch: (event: any) => {
				this.loadSectors(event.data.term);
			},
		},
		{ key: 'minimumEducation', label: 'minimumEducation', classes: 'col-3 mt-3' },
		{ key: 'numberOfVacancies', label: 'numberOfVacancies', classes: 'col-3 mt-3' },
		{
			groupLabel: 'yearsOfExperience',
			groupClasses: 'col-3 mt-3',
			children: [
				{ classes: 'col-6', key: 'yearsOfExperienceFrom' },
				{ classes: 'col-6', key: 'yearsOfExperienceTo' },
			],
		},
		{
			classes: 'col-3 mt-3',
			key: 'experienceLevel',
			label: 'experienceLevel',
			dropDownSearch: (event: any) => {
				this.loadExperienceLevels(event.data.term);
			},
		},
		{
			groupLabel: 'expectedMonthlySalary',
			groupClasses: 'col-3 mt-3',
			children: [
				{ classes: 'col-6', key: 'expectedMonthlySalaryFrom' },
				{ classes: 'col-6', key: 'expectedMonthlySalaryTo' },
			],
		},
		{
			groupLabel: 'joiningDate',
			groupClasses: 'col-3 mt-3',
			children: [
				{ classes: 'col-6', key: 'joiningDate' },
				{ classes: 'col-6 d-flex align-items-center', key: 'immediate' },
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
		},

		{
			classes: 'col-9 mt-3',
			key: 'languagesKnown',
			label: 'languagesKnown',
			// its important to define options here so the field take it when you edit on it
			options: [],
			dropDownSearch: (event: any) => {
				this.loadLanguages(event.data.term);
			},
			configs: {
				multiple: true,
			},
		},
		{
			classes: 'col-3 mt-3',
			key: 'visaStatus',
			label: 'visaStatus',
			// its important to define options here so the field take it when you edit on it
			options: [],
			dropDownSearch: (event: any) => {
				this.loadVisaStatus(event.data.term);
			},
			configs: {
				multiple: true,
			},
		},
		{
			classes: 'col-3 mt-3',
			key: 'drivingLicense',
			label: 'drivingLicense',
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
			configs: {
				multiple: true,
			},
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
			configs: {
				multiple: true,
			},
		},
		{
			classes: 'col-3 mt-3',
			key: 'martialStatus',
			label: 'martialStatus',
			// its important to define options here so the field take it when you edit on it
			options: [],
			dropDownSearch: (event: any) => {
				this.loadMartialStatuses(event.data.term);
			},
			configs: {
				multiple: true,
			},
		},
	];
	extraDetailsFormGroup: FormGroup = new FormGroup({});
	countryChangeSubject: Subject<string> = new Subject<string>();
	selectedCountry = '';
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
	) {}

	ngOnInit(): void {
		// load dropdown values
		this.loadCountries('countryOfTheJob');
		this.loadCountries('country');
		this.loadSectors();
		this.loadFunctionalArea();
		this.loadExperienceLevels();
		this.loadSkills();
		this.loadLanguages();
		this.loadVisaStatus();
		this.loadGender();
		this.loadMartialStatuses();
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
}
