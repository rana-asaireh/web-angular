import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { DROPDOWN_VALUES_SECTION_TYPES } from '@shared/constants';
import { CountriesList } from '@shared/models/countries-and-cities.model';
import { SectorsList } from '@shared/models/sectors.model';
import { populateDropDownItems } from '@shared/utilities/drop-down-items';
import { scrollToFirstInvalidControl } from '@shared/utilities/scroll-to';
import { combineLatest, Observable } from 'rxjs';
import { CountriesAndCitiesService } from '../../admin/dropdown-values/countries-and-cities/countries-and-cities.service';
import { SectorsService } from '../../admin/dropdown-values/sectors/sectors.service';

@Component({
	selector: 'hyr-settings-form',
	templateUrl: './settings-form.component.html',
	styleUrls: ['./settings-form.component.scss'],
})
export class SettingsFormComponent implements OnInit {
	formGroup!: FormGroup;
	jobSeekerCountryOfResidence = new Dropdown({
		key: 'jobseeker_country_of_residence',
		value: '',
		label: 'man_power_plan.country_of_residence',
		placeholder: 'job_seeker.select',
		options: [],
		config: {
			isSearchable: true,
			currentOption: {},
		},
	});
	jobSeekerNationality = new Dropdown({
		key: 'jobseeker_nationality',
		value: '',
		label: 'job_seeker.nationality',
		placeholder: 'job_seeker.select',
		options: [],
		config: {
			isSearchable: true,
			currentOption: {},
		},
	});
	jobSeekerSector = new Dropdown({
		key: 'jobseeker_sector',
		value: '',
		label: 'job_seeker.sector',
		placeholder: 'job_seeker.select',
		options: [],
		config: {
			isSearchable: true,
			currentOption: {},
		},
	});
	jobPostCountryOfResidence = new Dropdown({
		key: 'job_post_country_of_residence',
		value: '',
		label: 'man_power_plan.country_of_residence',
		placeholder: 'job_seeker.select',
		options: [],
		config: {
			isSearchable: true,
			currentOption: {},
		},
	});
	jobPostNationality = new Dropdown({
		key: 'job_post_nationality',
		value: '',
		label: 'job_seeker.nationality',
		placeholder: 'job_seeker.select',
		options: [],
		config: {
			isSearchable: true,
			currentOption: {},
		},
	});
	jobPostSector = new Dropdown({
		key: 'job+post_sector',
		value: '',
		label: 'job_seeker.sector',
		placeholder: 'job_seeker.select',
		options: [],
		config: {
			isSearchable: true,
			currentOption: {},
		},
	});
	addNationalId = new Checkbox({
		key: 'nationality_id',
		label: 'technical_settings.add_national_id',
		value: false,
		config: {
			hideTopLabel: true,
		},
	});

	constructor(
		private inputGeneratorService: InputsGeneratorService,
		private sectorsService: SectorsService,
		private countriesAndCitiesService: CountriesAndCitiesService,
	) {}

	ngOnInit(): void {
		this.initializeForm();
	}

	initializeForm(): void {
		this.formGroup = this.inputGeneratorService.generateFormGroup([
			this.jobSeekerCountryOfResidence,
			this.jobSeekerNationality,
			this.jobSeekerSector,
			this.jobPostCountryOfResidence,
			this.jobPostNationality,
			this.jobPostSector,
			this.addNationalId,
		]);

		combineLatest([
			this.loadSectors(DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER),
			this.loadSectors(DROPDOWN_VALUES_SECTION_TYPES.JOB_POST),
			this.loadCountries(DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER),
			this.loadCountries(DROPDOWN_VALUES_SECTION_TYPES.JOB_POST),
		]).subscribe(([sectorsJobSeeker, sectorsJobPost, countriesJobSeeker, countriesJobPost]) => {
			this.jobSeekerSector.options = populateDropDownItems(sectorsJobSeeker.docs);
			this.jobPostSector.options = populateDropDownItems(sectorsJobPost.docs);
			this.jobSeekerNationality.options = populateDropDownItems(countriesJobSeeker.docs);
			this.jobSeekerCountryOfResidence.options = populateDropDownItems(countriesJobSeeker.docs);
			this.jobPostNationality.options = populateDropDownItems(countriesJobPost.docs);
			this.jobPostCountryOfResidence.options = populateDropDownItems(countriesJobPost.docs);
		});
	}

	loadSectors(type: string, term?: string): Observable<SectorsList> {
		return this.sectorsService.getSectorsList({ name: term }, type);
	}

	loadCountries(type: string, term?: string): Observable<CountriesList> {
		return this.countriesAndCitiesService.getCountriesList({ name: term }, type);
	}

	dropdownSearched(event: any, input: InputBase): void {
		let loadData: Observable<any> = new Observable();
		switch (input.key) {
			case this.jobSeekerCountryOfResidence.key:
				loadData = this.loadCountries(DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER, event.data.term);
				break;
			case this.jobSeekerNationality.key:
				loadData = this.loadCountries(DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER, event.data.term);
				break;
			case this.jobSeekerSector.key:
				loadData = this.loadSectors(DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER, event.data.term);
				break;
			case this.jobPostCountryOfResidence.key:
				loadData = this.loadCountries(DROPDOWN_VALUES_SECTION_TYPES.JOB_POST, event.data.term);
				break;
			case this.jobPostNationality.key:
				loadData = this.loadCountries(DROPDOWN_VALUES_SECTION_TYPES.JOB_POST, event.data.term);
				break;
			case this.jobPostSector.key:
				loadData = this.loadSectors(DROPDOWN_VALUES_SECTION_TYPES.JOB_POST, event.data.term);
				break;
			default:
				break;
		}
		loadData.subscribe(data => {
			input.options = populateDropDownItems(data.docs);
		});
	}

	formSubmitted(): void {
		this.formGroup.markAllAsTouched();
		scrollToFirstInvalidControl();
		if (this.formGroup.valid) {
			// TODO: send the data
		}
	}
}
