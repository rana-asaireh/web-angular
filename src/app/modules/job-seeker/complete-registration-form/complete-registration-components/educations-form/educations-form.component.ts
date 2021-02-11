import { Component, Input, OnChanges, OnInit } from '@angular/core';
import { InputsGeneratorService } from '../../../../../shared/components/form-inputs/services/inputs-generator.service';
import { FormArray, FormBuilder, FormGroup } from '@angular/forms';
import { InputBase } from '../../../../../shared/components/form-inputs/input-base';
import { TextBox } from '../../../../../shared/components/form-inputs/components/text-box/text-box';
import { Dropdown } from '../../../../../shared/components/form-inputs/components/dropdown/dropdown';
import { Datepicker } from '../../../../../shared/components/form-inputs/components/datepicker/datepicker';
import { ExperienceLevel } from '../../../../../shared/models/experience-levels.model';
import { Country } from '../../../../../shared/models/countries-and-cities.model';
import { Sector } from '../../../../../shared/models/sectors.model';
import { CountriesAndCitiesService } from '../../../../admin/dropdown-values/countries-and-cities/countries-and-cities.service';
import { Checkbox } from '../../../../../shared/components/form-inputs/components/checkbox/checkbox';
import { EducationLevelsService } from '../../../../admin/dropdown-values/education-levels/education-levels.service';

@Component({
	selector: 'hyr-education-form',
	templateUrl: './educations-form.component.html',
	styleUrls: ['./educations-form.component.html'],
})
export class EducationsFormComponent implements OnInit, OnChanges {
	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() experiencesLevels: ExperienceLevel[] = [];
	sectorsList: Sector[] = [];
	countriesList: Country[] = [];
	citiesList: any[] = [];
	highestEducation: InputBase<string> = new Dropdown({
		key: 'highestEducation',
		value: '',
		label: 'job_seeker.highest_education',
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
	universityOrSchool: InputBase<string> = new TextBox({
		key: 'universityOrSchool',
		value: '',
		label: 'job_seeker.university_or_school',
		placeholder: 'job_seeker.university_or_school',
	});
	fieldOfStudy: InputBase<string> = new TextBox({
		key: 'fieldOfStudy',
		value: '',
		label: 'job_seeker.field_of_study',
		placeholder: 'job_seeker.enter_field_of_study',
	});
	educationalQualification: InputBase<string> = new Dropdown({
		key: 'educationalQualification',
		value: '',
		label: 'job_seeker.educational_qualification',
		placeholder: 'job_seeker.select',
		options: [],
		config: {
			isSearchable: true,
		},
	});
	gradingSystem: InputBase<string> = new Dropdown({
		key: 'gradingSystem',
		value: '',
		label: 'job_seeker.grading_system',
		placeholder: 'job_seeker.select',
		options: [],
		config: {
			isSearchable: true,
		},
	});
	grade: InputBase<string> = new TextBox({
		key: 'grade',
		value: '',
		label: 'job_seeker.grade',
		placeholder: 'job_seeker.enter_your_grade',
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
	currentlyStudying: InputBase<boolean> = new Checkbox({
		key: 'currentlyStudying',
		value: false,
		label: 'job_seeker.currently_studying',
		config: {
			hideTopLabel: true,
		},
	});

	constructor(
		private inputsGenerator: InputsGeneratorService,
		private fb: FormBuilder,
		private countriesAndCitiesService: CountriesAndCitiesService,
		private educationLevelsService: EducationLevelsService,
	) {}

	ngOnInit(): void {
		this.initializeForm();
		this.getCountriesList();
		this.getEducationQualificationsList();
	}

	ngOnChanges(): void {}

	// get educationForms group control
	get educationForms(): FormArray {
		return this.formGroup.get('educationForms') as FormArray;
	}

	educationFormGroup(index: number): FormGroup {
		return this.educationForms.controls[index] as FormGroup;
	}

	// get sector control
	// get sectorControl(): FormControl {
	// 	return this.educationForms.controls.sector as FormControl;
	// }

	getCountriesList(searchQuery: string = ''): void {
		this.countriesAndCitiesService.getCountriesList({ name: searchQuery }).subscribe((data: any) => {
			this.fillCountriesList(data.docs);
		});
	}
	getEducationQualificationsList(searchQuery: string = ''): void {
		this.educationLevelsService.getEducationLevelsList({ name: searchQuery }).subscribe((data: any) => {
			this.fillQualificationsLevelsList(data.docs);
		});
	}

	// getSectorsList(): void {
	// 	this.sectorsService.getSectorsList().subscribe((data: any) => {
	// 		this.fillSectorsList(data.docs);
	// 	});
	// }

	getCitiesList(countryId: string): void {
		this.countriesAndCitiesService.getCitiesList(countryId, {}, 'jobseeker').subscribe((data: any) => {
			this.citiesList = data.docs;
			this.fillCitiesList();
		});
	}

	fillQualificationsLevelsList(sectorsList: Sector[]): void {
		this.educationalQualification.options = sectorsList.map((educationalQualification, index) => {
			return {
				id: index,
				key: educationalQualification._id,
				value: educationalQualification.name,
			};
		});

		this.highestEducation.options = [...this.educationalQualification.options];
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
			highestEducation: this.inputsGenerator.generateFormControl(this.highestEducation),
			country: this.inputsGenerator.generateFormControl(this.country),
			city: this.inputsGenerator.generateFormControl(this.city),
			universityOrSchool: this.inputsGenerator.generateFormControl(this.universityOrSchool),
			fieldOfStudy: this.inputsGenerator.generateFormControl(this.fieldOfStudy),
			educationalQualification: this.inputsGenerator.generateFormControl(this.educationalQualification),
			gradingSystem: this.inputsGenerator.generateFormControl(this.gradingSystem),
			grade: this.inputsGenerator.generateFormControl(this.grade),
			startDate: this.inputsGenerator.generateFormControl(this.startDate),
			endDate: this.inputsGenerator.generateFormControl(this.endDate),
			currentlyStudying: this.inputsGenerator.generateFormControl(this.currentlyStudying),
		});
	}

	initializeForm(): void {
		// this.formGroup.addControl(
		// 	'educationForms',
		// 	this.fb.group({
		// 		highestEducation: this.inputsGenerator.generateFormControl(this.highestEducation),
		// 		country: this.inputsGenerator.generateFormControl(this.country),
		// 		city: this.inputsGenerator.generateFormControl(this.city),
		// 		universityOrSchool: this.inputsGenerator.generateFormControl(this.universityOrSchool),
		// 		fieldOfStudy: this.inputsGenerator.generateFormControl(this.fieldOfStudy),
		// 		educationalQualification: this.inputsGenerator.generateFormControl(this.educationalQualification),
		// 		gradingSystem: this.inputsGenerator.generateFormControl(this.gradingSystem),
		// 		grade: this.inputsGenerator.generateFormControl(this.grade),
		// 		startDate: this.inputsGenerator.generateFormControl(this.startDate),
		// 		endDate: this.inputsGenerator.generateFormControl(this.endDate),
		// 		currentlyStudying: this.inputsGenerator.generateFormControl(this.currentlyStudying),
		// 	}),
		// );

		this.formGroup.addControl('educationForms', this.fb.array([this.generateNewGroup()]));
	}

	addNewForm(): void {
		this.educationForms.push(this.generateNewGroup());
	}
}
