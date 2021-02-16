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
import { ModalComponent } from '@shared/components/modal/modal.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';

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
	selectedCountryId = '';
	companyName: InputBase<string> = new TextBox({
		key: 'company',
		value: '',
		label: 'job_seeker.company',
		placeholder: 'job_seeker.enter_company_name',
		validation: {
			required: true,
		},
	});
	title: InputBase<string> = new TextBox({
		key: 'title',
		value: '',
		label: 'job_seeker.title',
		placeholder: 'job_seeker.enter_title',
		validation: {
			required: true,
		},
	});
	sector: InputBase<string> = new Dropdown({
		key: 'sector',
		value: '',
		label: 'job_seeker.sector',
		placeholder: 'job_seeker.select',
		options: [],
		config: {
			isSearchable: true,
		},
		validation: {
			required: true,
		},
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
		validation: {
			required: true,
		},
	});
	city: InputBase<string> = new Dropdown({
		key: 'city',
		value: '',
		label: 'job_seeker.city',
		placeholder: 'job_seeker.select',
		options: [],
		config: {
			isSearchable: true,
		},
		validation: {
			required: true,
		},
	});
	roles: InputBase<string> = new Dropdown({
		key: 'roles_and_responsibilities',
		value: '',
		label: 'job_seeker.roles_and_responsibilities',
		placeholder: 'job_seeker.select',
		options: [],
		config: {
			isTagMenu: true,
		},
		validation: {
			required: true,
		},
	});
	startDate: InputBase<string> = new Datepicker({
		key: 'start_date',
		value: '',
		label: 'job_seeker.start_date',
		placeholder: 'job_seeker.select',
		validation: {
			required: true,
		},
	});
	endDate: InputBase<string> = new Datepicker({
		key: 'end_date',
		value: '',
		label: 'job_seeker.end_date',
		placeholder: 'job_seeker.select',
		validation: {
			required: true,
		},
	});
	toDate: InputBase<boolean> = new Checkbox({
		key: 'to_date',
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
		public modalService: NgbModal,
		public translateService: TranslateService,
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
		return this.formGroup.get('work_experiences') as FormArray;
	}

	workExperiencesFormGroup(index: number): FormGroup {
		return this.workExperiencesForms.controls[index] as FormGroup;
	}

	getCountriesList(searchQuery: any = ''): void {
		this.countriesAndCitiesService
			.getCountriesList({ name: searchQuery?.data?.term }, 'jobseeker')
			.subscribe((data: any) => {
				this.fillCountriesList(data.docs);
			});
	}

	getSectorsList(searchQuery: any = ''): void {
		this.sectorsService.getSectorsList({ name: searchQuery?.data?.term }).subscribe((data: any) => {
			this.fillSectorsList(data.docs);
		});
	}

	getCitiesList(searchQuery: any = ''): void {
		if (this.selectedCountryId) {
			this.countriesAndCitiesService
				.getCitiesList(this.selectedCountryId, { name: searchQuery?.data?.term }, 'jobseeker')
				.subscribe((data: any) => {
					this.citiesList = data.docs;
					this.fillCitiesList();
				});
		}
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
	countryChanged(event: any): void {
		this.selectedCountryId = event.id;
		this.getCitiesList();
	}

	// searchCountry(searchKey: any): void {
	// 	this.getCountriesList(searchKey?.term);
	// }

	generateNewGroup(): FormGroup {
		return new FormGroup({
			company: this.inputsGenerator.generateFormControl(this.companyName),
			title: this.inputsGenerator.generateFormControl(this.title),
			sector: this.inputsGenerator.generateFormControl(this.sector),
			country: this.inputsGenerator.generateFormControl(this.country),
			city: this.inputsGenerator.generateFormControl(this.city),
			start_date: this.inputsGenerator.generateFormControl(this.startDate),
			end_date: this.inputsGenerator.generateFormControl(this.endDate),
			to_date: this.inputsGenerator.generateFormControl(this.toDate),
			roles_and_responsibilities: this.inputsGenerator.generateFormControl(this.roles),
		});
	}

	initializeForm(): void {
		this.formGroup.addControl('work_experiences', this.fb.array([this.generateNewGroup()]));
	}

	addNewForm(): void {
		this.workExperiencesForms.push(this.generateNewGroup());
	}

	removeWorkExperience(index: number): void {
		const modal = this.modalService.open(ModalComponent, { centered: true });

		modal.componentInstance.body = this.translateService.instant(
			'job_seeker.are_you_sure_want_to_remove_experience',
		);

		modal.result
			.then(() => {
				this.workExperiencesForms.removeAt(index);
			})
			.catch(() => {})
			.finally();
	}

	toDateUpdated(index: number): void {
		console.log(this.workExperiencesFormGroup(index).controls.end_date.value);

		if (this.workExperiencesFormGroup(index).controls.to_date.value) {
			this.workExperiencesFormGroup(index).controls.end_date.patchValue({
				year: new Date().getFullYear(),
				month: new Date().getMonth() + 1,
				day: new Date().getDay(),
			});
		}
	}

	// check if should show the field based on the backend
	checkFieldAvailable(fieldName: string): number {
		return this.fieldsList.filter((field: any) => field.name === fieldName).length;
	}
}
