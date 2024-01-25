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
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { ListService } from '../../../../admin/dropdown-values/list/list.service';
import { apiPaths } from '@shared/api-paths';
import { DropdownItems } from '@shared/models/dropdown-list-item.model';
import { DropdownListService } from 'src/app/modules/admin/dropdown-values/dropdown-list/dropdown-list.service';
import { combineLatest } from 'rxjs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { DROPDOWN_VALUES, DROPDOWN_VALUES_SECTION_TYPES } from '@shared/constants/inputs';
import { ALPHA_NUM_REGEX } from '@shared/constants/general';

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
	@Input() isProfile = false;
	@Input() extendedFields: DynamicInput[] = [];
	fieldsList = [];
	workExperiencesList: any = [];
	company = this.schemaGeneratorService.generateSchema(
		'company',
		true,
		'',
		'',
		{ custom_hint: 'job_seeker.company_hint', custom_error_msg: [''] },
		{ pattern: ALPHA_NUM_REGEX, min: 4, max: 100 },
	);
	job = this.schemaGeneratorService.generateSchema(
		'job',
		true,
		'',
		'',
		{ custom_hint: 'job_seeker.job_hint', custom_error_msg: [''] },
		{ pattern: ALPHA_NUM_REGEX, min: 4, max: 100 },
	);
	sector = this.schemaGeneratorService.generateSchema('sector');
	country = this.schemaGeneratorService.generateSchema('country');
	rolesAndResponsibilities = this.schemaGeneratorService.generateSchema('roles_and_responsibilities');
	startDate = this.schemaGeneratorService.generateSchema(
		'start_date',
		true,
		'',
		'',
		{ is_birth_date: true },
		{ max_date: 'now' },
	);
	endDate = this.schemaGeneratorService.generateSchema(
		'end_date',
		true,
		'',
		'',
		{ is_birth_date: true },
		{ max_date: 'now' },
	);
	currentlyWorking = this.schemaGeneratorService.generateSchema('currently_working');
	default = this.schemaGeneratorService.generateSchema('default');
	citiesInputArray: InputBase[] = [];
	selectedCountries: string[] = [];
	projectFieldsList!: DropdownItems;
	projectSubfieldsList!: DropdownItems;
	projectProductsList!: DropdownItems;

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
		private dropdownListService: DropdownListService,
	) {}

	ngOnInit(): void {
		this.initializeSchema();
		this.getCountriesList();
		this.getSectorsList();
	}

	initializeSchema(): void {
		this.company = this.schemaGeneratorService.generateSchema(
			'company',
			this.completeRegistrationFormService.getFieldValidation('company', this.fields).exists || false,
			'',
			'',
			{ custom_hint: 'job_seeker.company_hint', custom_error_msg: [''] },
			{ pattern: ALPHA_NUM_REGEX, min: 4, max: 100 },
		);
		this.job = this.schemaGeneratorService.generateSchema(
			'job',
			this.completeRegistrationFormService.getFieldValidation('job', this.fields).exists || false,
			'',
			'job_title',
			{ custom_hint: 'job_seeker.job_hint', custom_error_msg: [''] },
			{ pattern: ALPHA_NUM_REGEX, min: 4, max: 100 },
		);
		this.sector = this.schemaGeneratorService.generateSchema(
			'sector',
			this.completeRegistrationFormService.getFieldValidation('sector', this.fields).exists || false,
		);
		this.country = this.schemaGeneratorService.generateSchema(
			'country',
			this.completeRegistrationFormService.getFieldValidation('country', this.fields).exists || false,
		);
		this.rolesAndResponsibilities = this.schemaGeneratorService.generateSchema(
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
			this.workExperiencesForms.controls.forEach((_, index: number) => {
				if (!this.citiesInputArray[index]) {
					// add city control if it doesn't exist
					const cityInput = this.schemaGeneratorService.generateSchema(
						'city',
						this.completeRegistrationFormService.getFieldValidation('city', this.fields).exists || false,
					);
					this.citiesInputArray.push(cityInput);
					this.selectedCountries.push('');
					this.workExperiencesFormGroup(index)?.addControl(
						'city',
						this.inputsGenerator.generateFormControl(cityInput),
					);
				}
			});

			changes?.sectionFormData?.currentValue?.value.map((item: any) => {
				// in update case dont init more forms than number of already saved
				if (this.workExperiencesForms.length < changes?.sectionFormData?.currentValue?.value?.length) {
					this.addNewForm();
				}

				// if selected option not available in response page then push it
				for (const [key] of Object.entries(item)) {
					this.pushAlreadySelectedItemToOptions(key, item);
				}
				let rolesAndResponsibilities = '';
				item.roles_and_responsibilities.forEach((role: string) => (rolesAndResponsibilities += role + '\n'));
				this.workExperiencesList.push({
					city: item.city?._id,
					company: item.company,
					country: item.country?._id,
					start_date: generateDateObject(item.start_date),
					end_date: item.currently_working
						? generateDateObject(new Date())
						: generateDateObject(item.end_date),
					currently_working: item.currently_working,
					job: item.job,
					roles_and_responsibilities: rolesAndResponsibilities,
					sector: item.sector?._id,
					default: item.default,
				});
			});

			this.ref.detectChanges();
			this.workExperiencesForms.patchValue(this.workExperiencesList);
			(this.workExperiencesList as any[]).forEach((workExperience, index) => {
				this.countryChanged({ id: workExperience.country }, index, false);
			});
			if (this.isProfile && this.websiteSettings?.internal_database) {
				this.getInternalDatabaseDropdownValues();
			}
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

	getCitiesList(index: number, searchQuery: any = ''): void {
		if (this.selectedCountries[index]) {
			this.countriesAndCitiesService
				.getCitiesList(
					this.selectedCountries[index],
					{ name: searchQuery?.data?.term },
					DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
				)
				.subscribe((data: any) => {
					this.citiesInputArray[index].options = [];
					this.fillCityDropdown(data.docs, index);
				});
		}
	}

	fillCityDropdown(list: any, index: number): void {
		// get city id from form
		const fromCityId = this.workExperiencesFormGroup(index).controls.city?.value;
		// get city id from data to get label
		const userCity = this.sectionFormData?.value[index]?.city;

		this.completeRegistrationFormService.fillDropDownOption(list).then((arrayList: any) => {
			if (fromCityId && userCity) {
				const userCityExist = arrayList.some((city: { _id: string }) => city._id === fromCityId);
				if (!userCityExist) {
					arrayList.unshift({
						id: arrayList.length + 1,
						key: userCity._id,
						value: userCity.job_seeker,
					});
				}
			}
			this.citiesInputArray[index].options = arrayList;
		});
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
	countryChanged(event: any, workExperienceIndex: number = 0, resetCity = true): void {
		this.selectedCountries[workExperienceIndex] = event.id;
		if (resetCity) {
			// reset cities and universities
			this.workExperiencesFormGroup(workExperienceIndex).controls.city.patchValue('');
		}
		if (this.selectedCountries[workExperienceIndex]) {
			this.getCitiesList(workExperienceIndex);
		}
	}

	countryCleared(workExperienceIndex: number = 0): void {
		this.workExperiencesFormGroup(workExperienceIndex).controls.city.patchValue('');
		this.citiesInputArray[workExperienceIndex].options = [];
		this.getCountriesList();
	}

	generateNewGroup(): FormGroup {
		const formGroups = {};
		this.fieldsList.forEach((field: any) => {
			if (field.name && this[camelCase(field.name)]) {
				formGroups[field.name] = this.inputsGenerator.generateFormControl(this[camelCase(field.name)]);
			}
		});
		return new FormGroup(formGroups);
	}

	initializeForm(): void {
		this.formGroup.addControl('work_experiences', this.fb.array([]));
	}

	addNewForm(): void {
		const cityInput = this.schemaGeneratorService.generateSchema(
			'city',
			this.completeRegistrationFormService.getFieldValidation('city', this.fields).exists || false,
		);
		const formGroup = this.generateNewGroup();
		this.citiesInputArray.push(cityInput);
		this.selectedCountries.push('');
		formGroup.addControl('city', this.inputsGenerator.generateFormControl(cityInput));
		this.workExperiencesForms.push(formGroup);
		// if default country exists load cities for the default country
		if (this.websiteSettings?.default_values?.jobseeker_country_of_residence) {
			this.countryChanged(
				{ id: this.websiteSettings?.default_values?.jobseeker_country_of_residence._id },
				this.workExperiencesForms.length ? this.workExperiencesForms.length - 1 : 0,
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
				this.citiesInputArray.splice(index, 1);
				this.selectedCountries.splice(index, 1);
			})
			.catch(() => {})
			.finally();
	}

	// check if should show the field based on the backend
	checkFieldAvailable(fieldName: string): boolean {
		return this.fieldsList.some((field: any) => field.name === fieldName);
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

	defaultUpdated(index: number): void {
		// force default to set true on click, it can be tunred into false only by selecting another one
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

	getInternalDatabaseDropdownValues(): void {
		combineLatest([
			this.dropdownListService.getList(DROPDOWN_VALUES.PROJECT_FIELD, {}, true),
			this.dropdownListService.getList(DROPDOWN_VALUES.PROJECT_SUBFIELD, {}, true),
			this.dropdownListService.getList(DROPDOWN_VALUES.PRODUCT, {}, true),
		]).subscribe(([projectFieldsList, projectSubfieldsList, projectProductsList]) => {
			this.projectFieldsList = projectFieldsList;
			this.projectSubfieldsList = projectSubfieldsList;
			this.projectProductsList = projectProductsList;
			// fill internal database fields
			const internalDatabaseFieldsValues: any[] = [];
			this.sectionFormData?.value.forEach((item: any) => {
				internalDatabaseFieldsValues.push({
					// internal database fields
					project_field: item.project_field?._id,
					project_sub_field: item.project_sub_field?._id,
					project_product: item.project_product?._id,
					remark: item.remark,
				});
			});
			this.ref.detectChanges();
			this.workExperiencesForms.patchValue(internalDatabaseFieldsValues);
		});
	}

	getInputData(field: DynamicInput, formGroupIndex: number): DynamicInput {
		if (this.sectionFormData.value?.[formGroupIndex]?.[field.key]?._id) {
			field.value = this.sectionFormData.value?.[formGroupIndex]?.[field.key]?._id;
			field.answer = [this.sectionFormData.value?.[formGroupIndex]?.[field.key]?._id];
			this.formGroup.patchValue({ [field.key]: this.sectionFormData.value?.[formGroupIndex]?.[field.key]?._id });
		} else {
			field.value = this.sectionFormData.value?.[formGroupIndex]?.[field.key];
			field.answer = this.sectionFormData.value?.[formGroupIndex]?.[field.key];
		}

		return field;
	}
}
