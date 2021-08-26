import { ChangeDetectorRef, Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { FormArray, FormBuilder, FormGroup, AbstractControl } from '@angular/forms';
import { ExperienceLevel } from '@shared/models/experience-levels.model';
import { CountriesAndCitiesService } from '../../../../admin/dropdown-values/countries-and-cities/countries-and-cities.service';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { generateDateObject } from '@shared/utilities/dates';
import { SchemaGeneratorService } from '../../services/schema-generator.service';
import { CompleteRegistrationFormService } from '../../services/complete-registration-form.service';
import { camelCase } from '@shared/utilities/string';
import { DROPDOWN_VALUES_SECTION_TYPES } from '@shared/constants';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { ListService } from '../../../../admin/dropdown-values/list/list.service';
import { apiPaths } from '@shared/api-paths';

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
	@Input() websiteSettings!: WebsiteSettings;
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
	default = this.schemaGeneratorService.generateSchema('default');

	constructor(
		private inputsGenerator: InputsGeneratorService,
		private fb: FormBuilder,
		private listService: ListService,
		private countriesAndCitiesService: CountriesAndCitiesService,
		public modalService: NgbModal,
		public translateService: TranslateService,
		private ref: ChangeDetectorRef,
		private schemaGeneratorService: SchemaGeneratorService,
		private completeRegistrationFormService: CompleteRegistrationFormService,
	) {}

	ngOnInit(): void {
		this.initializeSchema();
		this.getCountriesList();
		this.getSectorsList();
	}

	initializeSchema(): void {
		this.companyName = this.schemaGeneratorService.generateSchema(
			'company',
			this.completeRegistrationFormService.getFieldValidation('company', this.fields).exists || false,
		);
		this.title = this.schemaGeneratorService.generateSchema(
			'title',
			this.completeRegistrationFormService.getFieldValidation('job', this.fields).exists || false,
		);
		this.sector = this.schemaGeneratorService.generateSchema(
			'sector',
			this.completeRegistrationFormService.getFieldValidation('sector', this.fields).exists || false,
		);
		this.country = this.schemaGeneratorService.generateSchema(
			'country',
			this.completeRegistrationFormService.getFieldValidation('country', this.fields).exists || false,
		);
		this.city = this.schemaGeneratorService.generateSchema(
			'city',
			this.completeRegistrationFormService.getFieldValidation('city', this.fields).exists || false,
		);
		this.roles = this.schemaGeneratorService.generateSchema(
			'roles_and_responsibilities',
			this.completeRegistrationFormService.getFieldValidation('roles_and_responsibilities', this.fields).exists ||
				false,
		);
		this.startDate = this.schemaGeneratorService.generateSchema(
			'start_date',
			this.completeRegistrationFormService.getFieldValidation('start_date', this.fields).exists || false,
		);
		this.endDate = this.schemaGeneratorService.generateSchema(
			'end_date',
			this.completeRegistrationFormService.getFieldValidation('end_date', this.fields).exists || false,
		);
		this.currentlyWorking = this.schemaGeneratorService.generateSchema(
			'currently_working',
			this.completeRegistrationFormService.getFieldValidation('currently_working', this.fields).exists || false,
		);
		this.default = this.schemaGeneratorService.generateSchema(
			'default',
			this.completeRegistrationFormService.getFieldValidation('default', this.fields).exists || false,
		);
		if (this.websiteSettings) {
			this.setDefaultValues(this.websiteSettings);
		}
	}

	ngOnChanges(changes: SimpleChanges): void {
		// fill fields from the api
		if (changes?.fields?.currentValue) {
			this.fieldsList = changes.fields.currentValue;
		}

		this.initializeSchema();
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
				for (const [key] of Object.entries(item)) {
					this.pushAlreadySelectedItemToOptions(key, item);
				}

				this.workExperiencesList.push({
					city: item.city?._id,
					company: item.company,
					country: item.country?._id,
					start_date: generateDateObject(item.start_date),
					end_date: generateDateObject(item.end_date),
					currently_working: item.currently_working,
					job: item.job,
					roles_and_responsibilities: item.roles_and_responsibilities,
					sector: item.sector?._id,
					default: item.default,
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
		this.listService
			.getList(
				apiPaths.admin.dropdownValues.countries,
				{ name: searchQuery?.data?.term },
				DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
			)
			.subscribe((data: any) => {
				this.fillDropDownOptions(data.docs, 'country');
			});
	}

	getCitiesList(searchQuery: any = ''): void {
		if (this.selectedCountryId) {
			this.countriesAndCitiesService
				.getCitiesList(
					this.selectedCountryId,
					{ name: searchQuery?.data?.term },
					DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
				)
				.subscribe((data: any) => {
					this.fillDropDownOptions(data.docs, 'city');
				});
		}
	}

	getSectorsList(searchQuery: any = ''): void {
		this.listService
			.getList(
				apiPaths.admin.dropdownValues.sectors,
				{ name: searchQuery?.data?.term },
				DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
			)
			.subscribe((data: any) => {
				this.fillDropDownOptions(data.docs, 'sector');
			});
	}

	fillDropDownOptions(list: any, dropDown: string): void {
		this.completeRegistrationFormService.fillDropDownOption(list).then((arrayList: any) => {
			this[dropDown].options = arrayList;
		});
	}

	// update cities list on country change
	countryChanged(event: any, workExperienceIndex: number = 0): void {
		this.selectedCountryId = event.id;

		if (this.selectedCountryId) {
			// reset cities and universities
			this.workExperiencesFormGroup(workExperienceIndex).controls.city.patchValue([]);
			this.getCitiesList();
		}
	}

	countryCleared(workExperienceIndex: number = 0): void {
		this.workExperiencesFormGroup(workExperienceIndex).controls.city.patchValue([]);
		this.getCountriesList();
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
			default: this.inputsGenerator.generateFormControl(this.default),
		});
	}

	initializeForm(): void {
		this.formGroup.addControl('work_experiences', this.fb.array([]));
	}

	addNewForm(): void {
		this.workExperiencesForms.push(this.generateNewGroup());
		// if default country exists load cities for the default country
		if (this.websiteSettings?.default_values?.jobseeker_country_of_residence) {
			this.countryChanged(
				{ id: this.websiteSettings?.default_values?.jobseeker_country_of_residence._id },
				this.workExperiencesForms.length - 1,
			);
		}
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

	// check if should show the field based on the backend
	checkFieldAvailable(fieldName: string): number {
		return this.fieldsList.filter((field: any) => field.name === fieldName).length;
	}

	// if selected option not available in response page then push it
	pushAlreadySelectedItemToOptions(key: string, item: any): void {
		try {
			if (item[key] === 'country') {
				this.countryChanged({ id: item.country?._id });
			}
			this[camelCase(key)]?.options.push({
				id: this[camelCase(key)]?.options?.length,
				key: item[key]?._id,
				value: item[key]?.job_seeker,
			});
		} catch (e) {}
	}

	defaultUpdated(event: any, index: number): void {
		// force default to set true on click, it can be tunred into false only by selecting another one
		event.control.patchValue('true');
		this.workExperiencesForms.controls.forEach((item: AbstractControl, controlIndex: number) => {
			if (index !== controlIndex) {
				item.get('default')?.patchValue(false);
			}
		});
	}

	setDefaultValues(websiteSettings: WebsiteSettings): void {
		if (websiteSettings.default_values?.jobseeker_sector) {
			this.sector.value = websiteSettings.default_values.jobseeker_sector._id;
			this.sector = this.setupCurrentOption(
				{
					id: -1,
					key: websiteSettings.default_values.jobseeker_sector._id,
					value: websiteSettings.default_values.jobseeker_sector.job_seeker,
				},
				this.sector,
			);
		}
		if (websiteSettings.default_values?.jobseeker_country_of_residence) {
			this.country.value = websiteSettings.default_values.jobseeker_country_of_residence._id;
			this.country = this.setupCurrentOption(
				{
					id: -1,
					key: websiteSettings.default_values.jobseeker_country_of_residence._id,
					value: websiteSettings.default_values.jobseeker_country_of_residence.job_seeker,
				},
				this.country,
			);
		}
	}

	setupCurrentOption(currentOption: { id: number; key: string; value: string }, input: InputBase): InputBase<{}> {
		return {
			...input,
			config: {
				...input.config,
				currentOption,
			},
		};
	}
}
