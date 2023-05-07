import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { SalaryBenefitsService } from '../../../service/salary-benefits.service';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { CountriesAndCitiesService } from '../../../../../../dropdown-values/countries-and-cities/countries-and-cities.service';
import { BenefitItem } from '@shared/models/job-benefit.model';
import { DropdownListItem } from '@shared/models/dropdown-list-item.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { ScaleLevel } from '@shared/models/salary-scale';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { DROPDOWN_VALUES_SECTION_TYPES } from '@shared/constants/inputs';
import { HIDDEN_FIELDS } from '@shared/constants/general';

@Component({
	selector: 'hyr-benefits-main-inputs',
	templateUrl: './benefits-main-inputs.component.html',
	styleUrls: ['./benefits-main-inputs.component.scss'],
})
export class BenefitsMainInputsComponent implements OnInit, OnChanges {
	constructor(
		private fb: FormBuilder,
		private salaryBenefitsService: SalaryBenefitsService,
		private inputsGenerator: InputsGeneratorService,
		private countriesAndCitiesService: CountriesAndCitiesService,
		public websiteSettingsService: WebsiteSettingsService,
	) {}

	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() action = 'create';
	@Input() atLeastOneUnitRequired = false;
	@Input() benefitDetails!: BenefitItem;
	@Input() websiteSettings: WebsiteSettings | undefined;
	@Input() salaryScaleLevels: ScaleLevel[] = [];
	salaryScaleLevelsSchemas: Dropdown[] = [];
	selectedCountryId = '';
	hiddenFields = HIDDEN_FIELDS;
	offerLettersInput = new Dropdown({
		key: 'offerLetters',
		label: 'settings.offer_settings.organization_structure',
		options: [],
		config: {
			isSearchable: true,
		},
	});
	/* orgStructure = new Dropdown({
		key: 'org_structure',
		label: 'settings.offer_settings.organization_structure',
		options: [],
		config: {
			isSearchable: true,
		},
	}); */
	country = new Dropdown({
		key: 'country',
		label: 'settings.offer_settings.country',
		options: [],
		config: {
			isSearchable: true,
			currentOption: {},
		},
	});
	city = new Dropdown({
		key: 'city',
		label: 'settings.offer_settings.city',
		options: [],
		value: '',
		config: {
			isSearchable: true,
		},
	});
	nationality = new Dropdown({
		key: 'nationality',
		label: 'settings.offer_settings.candidate_nationality',
		options: [],
		config: {
			isSearchable: true,
			multiple: true,
		},
	});
	levelSchemas: any = [];

	ngOnInit(): void {
		// this.getOrgStructuresList();
		this.getCountriesList();
		this.getNationalitiesList();
		this.generateMainInfoControls();
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes?.salaryScaleLevels?.currentValue) {
			this.addSalaryScaleLevels(changes?.salaryScaleLevels?.currentValue);
		} else if (changes.websiteSettings?.currentValue) {
			this.setDefaultValues(changes.websiteSettings?.currentValue);
		}
	}

	setDefaultValues(websiteSettings: WebsiteSettings): void {
		if (websiteSettings.default_values) {
			this.formGroup.get('mainInfo')?.patchValue({
				country: websiteSettings.default_values.jobseeker_country_of_residence?._id,
				...(websiteSettings.default_values.jobseeker_nationality?._id && {
					nationality: [websiteSettings.default_values.jobseeker_nationality?._id],
				}),
			});
			if (websiteSettings.default_values.jobseeker_country_of_residence) {
				this.selectedCountryId = websiteSettings.default_values.jobseeker_country_of_residence._id;
				this.getCitiesList();
				this.country = this.setupCurrentOption(
					{
						id: -1,
						key: websiteSettings.default_values.jobseeker_country_of_residence._id,
						value: websiteSettings.default_values.jobseeker_country_of_residence.job_seeker,
					},
					this.country,
				);
			}
			if (websiteSettings.default_values.jobseeker_nationality) {
				this.nationality = this.setupCurrentOption(
					{
						id: -1,
						key: websiteSettings.default_values.jobseeker_nationality._id,
						value: websiteSettings.default_values.jobseeker_nationality.job_seeker,
					},
					this.nationality,
				);
			}
		}
	}

	setupCurrentOption(currentOption: { id: number; key: string; value: string }, input: Dropdown): Dropdown {
		return {
			...input,
			config: {
				...input.config,
				currentOption,
			},
		};
	}

	generateMainInfoControls(): void {
		// init data in update case
		if (this.benefitDetails && this.action === 'update') {
			this.country.value = this.benefitDetails.country?._id;
			this.city.value = this.benefitDetails.city?._id;
			this.nationality.value = this.benefitDetails.candidate_nationalities?.map((item: DropdownListItem) => {
				return item._id;
			});
			// this.orgStructure.value = this.benefitDetails.organization_structure?._id;
		}

		this.formGroup.addControl(
			'mainInfo',
			this.inputsGenerator.generateFormGroup([
				/* this.orgStructure, */ this.country,
				this.city,
				this.nationality,
			]),
		);
	}

	addSalaryScaleLevels(salaryScaleLevels: ScaleLevel[]): void {
		this.formGroup.removeControl('salary_scale_units');
		this.salaryScaleLevelsSchemas = [];
		const formGroup = {};
		let currentOption = [];
		salaryScaleLevels.forEach(level => {
			currentOption = this.benefitDetails?.salary_scale_units?.filter(
				unit => unit.level.toString() === level._id,
			);
			const schema = new Dropdown({
				key: level._id,
				label: '',
				value: currentOption?.length && currentOption[0]._id,
				options: level.units?.map((unit, unitIndex) => {
					return {
						id: unitIndex,
						key: unit._id,
						value: unit.name,
					};
				}),
				config: {
					hideTopLabel: true,
					isSearchable: true,
				},
			});
			this.salaryScaleLevelsSchemas.push(schema);
			formGroup[level._id] = this.inputsGenerator.generateFormControl(schema);
		});
		const levelsFormControlsGroup = this.fb.group(formGroup);
		this.formGroup.addControl('salary_scale_units', levelsFormControlsGroup);
	}

	get salaryScaleLevelsFormGroup(): FormGroup {
		return this.formGroup.get('salary_scale_units') as FormGroup;
	}

	get mainInfo(): FormGroup {
		return this.formGroup.get('mainInfo') as FormGroup;
	}

	/* 	getOrgStructuresList(searchQuery: any = ''): any {
		this.orgStructureService
			.getAll({ name: searchQuery?.data?.term ? searchQuery?.data?.term : '' })
			.subscribe((data: any) => {
				if (this.orgStructure.config) {
					this.orgStructure = {
						...this.orgStructure,
						options: this.salaryBenefitsService.fillDropDownOptions(data.docs),
						config: {
							isSearchable: true,
							currentOption: {
								id: this.benefitDetails ? 0 : -1,
								key: this.benefitDetails?.organization_structure?._id,
								value: this.benefitDetails?.organization_structure?.name,
							},
						},
					};
				}
			});
	} */

	getCountriesList(searchQuery: any = ''): void {
		this.countriesAndCitiesService
			.getCountriesList({ name: searchQuery?.data?.term }, DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER)
			.subscribe((data: any) => {
				if (this.country.config) {
					this.country = {
						...this.country,
						options: this.salaryBenefitsService.fillDropDownOptions(data.docs),
						config: {
							isSearchable: true,
							currentOption: {
								id: this.benefitDetails ? 0 : -1,
								key: this.benefitDetails?.country?._id,
								value: this.benefitDetails?.country?.job_post,
							},
						},
					};

					if (this.benefitDetails?.country?._id) {
						this.selectedCountryId = this.benefitDetails?.country?._id;
						this.getCitiesList();
					}
				}
			});
	}

	dropDownChanged(event: any): void {
		event.input.value = event?.id;
	}
	countriesListSearch($event: { data: { term: string }; input: Dropdown }): void {
		this.countriesAndCitiesService
			.getCountriesList({ name: $event.data?.term || '' }, DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER)
			.subscribe((data: any) => {
				$event.input.options = data.docs.map((item: any, index: number) => {
					return {
						id: index,
						key: item._id,
						value: item.job_seeker || item.name,
					};
				});
			});

		if (this.benefitDetails?.country?._id) {
			this.selectedCountryId = this.benefitDetails?.country?._id;
			this.getCitiesList();
		}
	}
	nationalitiesListSearch($event: { data: { term: string }; input: Dropdown }): void {
		this.countriesAndCitiesService
			.getCountriesList({ name: $event.data?.term || '' }, DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER)
			.subscribe((data: any) => {
				$event.input.options = data.docs.map((item: any, index: number) => {
					return {
						id: index,
						key: item._id,
						value: item.job_seeker || item.name,
					};
				});
			});
	}
	citiesListSearch($event: { data: { term: string }; input: Dropdown }): void {
		this.countriesAndCitiesService
			.getCitiesList(
				this.selectedCountryId,
				{ name: $event.data?.term || '' },
				DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
			)
			.subscribe((data: any) => {
				$event.input.options = data.docs.map((item: any, index: number) => {
					return {
						id: index,
						key: item._id,
						value: item.job_seeker || item.name,
					};
				});
			});
	}

	getNationalitiesList(): void {
		this.countriesAndCitiesService
			.getCountriesList({}, DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER)
			.subscribe((data: any) => {
				if (this.nationality.config) {
					// if nationality not in the list
					this.benefitDetails?.candidate_nationalities?.map((item: any) => {
						const candidateNationalityIndex = data.docs.findIndex((nationality: DropdownListItem) => {
							return nationality._id === item._id;
						});
						if (candidateNationalityIndex < 0) {
							data.docs.push(item);
						}
					});

					this.nationality = {
						...this.nationality,
						options: this.salaryBenefitsService.fillDropDownOptions(data.docs),
						config: {
							isSearchable: true,
							multiple: true,
							currentOption: this.benefitDetails?.candidate_nationalities?.length && {
								id: this.benefitDetails ? 0 : -1,
								key: this.benefitDetails?.candidate_nationalities[0]?._id,
								value: this.benefitDetails?.candidate_nationalities[0]?.job_post,
							},
						},
					};
				}
			});
	}

	getCitiesList(): void {
		this.countriesAndCitiesService
			.getCitiesList(this.selectedCountryId, {}, DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER)
			.subscribe((data: any) => {
				if (this.city.config) {
					this.city = {
						...this.city,
						options: this.salaryBenefitsService.fillDropDownOptions(data.docs),
						config: {
							isSearchable: true,
							currentOption: this.benefitDetails?.city && {
								id: this.benefitDetails ? 0 : -1,
								key: this.benefitDetails?.city._id,
								value: this.benefitDetails?.city.job_post,
							},
						},
					};
				}
			});
	}

	// update cities list on country change
	countryChanged(event: any): void {
		this.selectedCountryId = event.id;
		if (this.selectedCountryId) {
			// reset cities
			this.mainInfo.controls.city.patchValue([]);
			this.city.options = [];
			this.getCitiesList();
		}
	}

	countryCleared(): void {
		this.mainInfo.controls.city.patchValue([]);
		this.city.options = [];
	}
}
