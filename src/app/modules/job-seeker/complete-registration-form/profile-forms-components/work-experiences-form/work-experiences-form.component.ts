import { ChangeDetectorRef, Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { FormArray, FormBuilder, FormGroup } from '@angular/forms';
import { ExperienceLevel } from '@shared/models/experience-levels.model';
import { Country } from '@shared/models/countries-and-cities.model';
import { Sector } from '@shared/models/sectors.model';
import { CountriesAndCitiesService } from '../../../../admin/dropdown-values/countries-and-cities/countries-and-cities.service';
import { SectorsService } from '../../../../admin/dropdown-values/sectors/sectors.service';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { generateDateObject } from '@shared/utilities/dates';
import { SchemaGeneratorService } from '../../services/schema-generator.service';

@Component({
	selector: 'hyr-work-experiences-form',
	templateUrl: './work-experiences-form.component.html',
	styleUrls: ['./work-experiences-form.component.scss'],
})
export class WorkExperiencesFormComponent implements OnInit, OnChanges {
	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() experiencesLevels: ExperienceLevel[] = [];
	@Input() fields: any;
	@Input() sectionFormData: any;
	fieldsList = [];
	workExperiencesList: any = [];
	selectedCountryId = '';
	companyName = this.schemaGeneratorService.generateSchema('company');
	title = this.schemaGeneratorService.generateSchema('title');
	sector = this.schemaGeneratorService.generateSchema('sector');
	country = this.schemaGeneratorService.generateSchema('country');
	city = this.schemaGeneratorService.generateSchema('city');
	roles = this.schemaGeneratorService.generateSchema('roles_and_responsibilities');
	startDate = this.schemaGeneratorService.generateSchema('start_date');
	endDate = this.schemaGeneratorService.generateSchema('end_date');
	currentlyWorking = this.schemaGeneratorService.generateSchema('currently_working');

	constructor(
		private inputsGenerator: InputsGeneratorService,
		private fb: FormBuilder,
		private countriesAndCitiesService: CountriesAndCitiesService,
		private sectorsService: SectorsService,
		public modalService: NgbModal,
		public translateService: TranslateService,
		private ref: ChangeDetectorRef,
		private schemaGeneratorService: SchemaGeneratorService,
	) {}

	ngOnInit(): void {
		this.getCountriesList();
		this.getSectorsList();
	}

	ngOnChanges(changes: SimpleChanges): void {
		// fill fields from the api
		if (changes?.fields?.currentValue) {
			this.fieldsList = changes.fields.currentValue;
		}

		this.initializeForm();

		// for new user registration
		if (changes?.sectionFormData?.currentValue?.value?.length === 0 && this.workExperiencesForms.length < 1) {
			this.addNewForm();
		} else {
			changes?.sectionFormData?.currentValue?.value.map((item: any) => {
				// in update case dont init more forms than number of already saved
				if (this.workExperiencesForms.length < changes?.sectionFormData?.currentValue?.value?.length) {
					this.addNewForm();
				}

				// if selected option not available in response page then push it
				if (item.country) {
					this.countryChanged({ id: item.country?._id });
					this.country.options?.push({
						id: this.country?.options.length,
						key: item.country?._id,
						value: item.country?.name,
					});
				}

				if (item.city) {
					this.city.options?.push({
						id: this.city?.options.length,
						key: item.city?._id,
						value: item.city?.name,
					});
				}

				if (item.sector) {
					this.sector.options?.push({
						id: this.sector?.options.length,
						key: item.sector?._id,
						value: item.sector?.name,
					});
				}

				this.workExperiencesList.push({
					city: item.city?._id,
					company: item.company,
					country: item.country?._id,
					end_date: generateDateObject(item.end_date),
					job: item.job,
					roles_and_responsibilities: item.roles_and_responsibilities,
					sector: item.sector?._id,
					start_date: generateDateObject(item.start_date),
					currently_working: item.currently_working,
				});
			});

			this.ref.detectChanges();
			this.workExperiencesForms.patchValue(this.workExperiencesList);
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
					this.fillCitiesList(data.docs);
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

	fillCitiesList(citiesList: any[]): void {
		this.city.options = citiesList.map((city, index) => {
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

	generateNewGroup(): FormGroup {
		return new FormGroup({
			company: this.inputsGenerator.generateFormControl(this.companyName),
			job: this.inputsGenerator.generateFormControl(this.title),
			sector: this.inputsGenerator.generateFormControl(this.sector),
			country: this.inputsGenerator.generateFormControl(this.country),
			city: this.inputsGenerator.generateFormControl(this.city),
			start_date: this.inputsGenerator.generateFormControl(this.startDate),
			end_date: this.inputsGenerator.generateFormControl(this.endDate),
			currently_working: this.inputsGenerator.generateFormControl(this.currentlyWorking),
			roles_and_responsibilities: this.inputsGenerator.generateFormControl(this.roles),
		});
	}

	initializeForm(): void {
		this.formGroup.addControl('work_experiences', this.fb.array([]));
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

	currentlyWorkingUpdated(index: number): void {
		if (this.workExperiencesFormGroup(index).controls.currently_working.value) {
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
