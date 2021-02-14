import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { FormArray, FormBuilder, FormGroup } from '@angular/forms';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { Datepicker } from '@shared/components/form-inputs/components/datepicker/datepicker';
import { ExperienceLevel } from '@shared/models/experience-levels.model';
import { Country } from '@shared/models/countries-and-cities.model';
import { Sector } from '@shared/models/sectors.model';
import { CountriesAndCitiesService } from '../../../../admin/dropdown-values/countries-and-cities/countries-and-cities.service';
import { SectorsService } from '../../../../admin/dropdown-values/sectors/sectors.service';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';

@Component({
	selector: 'hyr-work-experiences-form',
	templateUrl: './work-experiences-form.component.html',
	styleUrls: ['./work-experiences-form.component.scss'],
})
export class WorkExperiencesFormComponent implements OnInit, OnChanges {
	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() experiencesLevels: ExperienceLevel[] = [];
	@Input() fields: any;
	sectorsList: Sector[] = [];
	countriesList: Country[] = [];
	citiesList: any[] = [];
	fieldsList = [];
	companyName: InputBase<string> = new TextBox({
		key: 'companyName',
		value: '',
		label: 'job_seeker.company',
		placeholder: 'job_seeker.enter_company_name',
	});
	title: InputBase<string> = new TextBox({
		key: 'title',
		value: '',
		label: 'job_seeker.title',
		placeholder: 'job_seeker.enter_title',
	});
	sector: InputBase<string> = new Dropdown({
		key: 'sector',
		value: '',
		label: 'job_seeker.sector',
		placeholder: 'job_seeker.select',
		options: [],
	});
	country: InputBase<string> = new Dropdown({
		key: 'country',
		value: '',
		label: 'job_seeker.country',
		placeholder: 'job_seeker.select',
		options: [],
		config: {
			isSearchable: true,
		},
	});
	city: InputBase<string> = new Dropdown({
		key: 'city',
		value: '',
		label: 'job_seeker.city',
		placeholder: 'job_seeker.select',
		options: [],
	});
	roles: InputBase<string> = new Dropdown({
		key: 'roles',
		value: '',
		label: 'job_seeker.roles_and_responsibilities',
		placeholder: 'job_seeker.select',
		options: [],
		config: {
			isTagMenu: true,
		},
	});
	startDate: InputBase<string> = new Datepicker({
		key: 'startDate',
		value: '',
		label: 'job_seeker.start_date',
		placeholder: 'job_seeker.select',
	});
	endDate: InputBase<string> = new Datepicker({
		key: 'endDate',
		value: '',
		label: 'job_seeker.end_date',
		placeholder: 'job_seeker.select',
	});
	toDate: InputBase<boolean> = new Checkbox({
		key: 'toDate',
		value: false,
		label: 'job_seeker.to_date',
		config: {
			hideTopLabel: true,
		},
	});
	constructor(
		private inputsGenerator: InputsGeneratorService,
		private fb: FormBuilder,
		private countriesAndCitiesService: CountriesAndCitiesService,
		private sectorsService: SectorsService,
	) {}

	ngOnInit(): void {
		this.initializeForm();
		this.getCountriesList();
		this.getSectorsList();
	}

	ngOnChanges(changes: SimpleChanges): void {
		// fill fields from the api
		if (changes.fields.currentValue) {
			this.fieldsList = changes.fields.currentValue;
		}
	}

	// get workExperiencesForms group control
	get workExperiencesForms(): FormArray {
		return this.formGroup.get('workExperiencesForms') as FormArray;
	}

	workExperiencesFormGroup(index: number): FormGroup {
		return this.workExperiencesForms.controls[index] as FormGroup;
	}

	// get toDateControl(): FormArray {
	// 	return this.formGroup.get('workExperiencesForms') as FormArray;
	// }

	getCountriesList(searchQuery: string = ''): void {
		this.countriesAndCitiesService.getCountriesList({ name: searchQuery }).subscribe((data: any) => {
			this.fillCountriesList(data.docs);
		});
	}

	getSectorsList(): void {
		this.sectorsService.getSectorsList().subscribe((data: any) => {
			this.fillSectorsList(data.docs);
		});
	}

	getCitiesList(countryId: string): void {
		this.countriesAndCitiesService.getCitiesList(countryId, {}, 'jobseeker').subscribe((data: any) => {
			this.citiesList = data.docs;
			this.fillCitiesList();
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

	fillCountriesList(countriesList: Country[]): void {
		this.country.options = countriesList.map((country, index) => {
			return {
				id: index,
				key: country._id,
				value: country.name,
			};
		});
	}

	fillCitiesList(): void {
		this.city.options = this.citiesList.map((city, index) => {
			return {
				id: index,
				key: city._id,
				value: city.name,
			};
		});
	}

	// update cities list on country change
	countryChanged(countryId: string): void {
		this.getCitiesList(countryId);
	}

	searchCountry(searchKey: any): void {
		this.getCountriesList(searchKey?.term);
	}

	generateNewGroup(): FormGroup {
		return new FormGroup({
			companyName: this.inputsGenerator.generateFormControl(this.companyName),
			title: this.inputsGenerator.generateFormControl(this.title),
			sector: this.inputsGenerator.generateFormControl(this.sector),
			country: this.inputsGenerator.generateFormControl(this.country),
			city: this.inputsGenerator.generateFormControl(this.city),
			startDate: this.inputsGenerator.generateFormControl(this.startDate),
			endDate: this.inputsGenerator.generateFormControl(this.endDate),
			toDate: this.inputsGenerator.generateFormControl(this.toDate),
			roles: this.inputsGenerator.generateFormControl(this.roles),
		});
	}
	initializeForm(): void {
		this.formGroup.addControl('workExperiencesForms', this.fb.array([this.generateNewGroup()]));
	}

	addNewForm(): void {
		this.workExperiencesForms.push(this.generateNewGroup());
	}

	// check if should show the field based on the backend
	checkFieldAvailable(fieldName: string): number {
		return this.fieldsList.filter((field: any) => field.name === fieldName).length;
	}
}
