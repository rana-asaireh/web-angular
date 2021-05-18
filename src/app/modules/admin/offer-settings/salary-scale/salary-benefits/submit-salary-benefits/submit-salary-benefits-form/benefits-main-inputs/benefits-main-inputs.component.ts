import { Component, Input, OnInit } from '@angular/core';
import { SalaryScaleLevel } from '@shared/models/salary-scale.model';
import { SalaryBenefitsService } from '../../../service/salary-benefits.service';
import { FormArray, FormControl, FormGroup } from '@angular/forms';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { SalaryScaleService } from '../../../../service/salary-scale.service';
import { DROPDOWN_VALUES_SECTION_TYPES } from '@shared/constants';
import { CountriesAndCitiesService } from '../../../../../../dropdown-values/countries-and-cities/countries-and-cities.service';
import { OrgStructureService } from '../../../../../../org-structure/service/org-structure.service';
import { BenefitItem } from '@shared/models/job-benefit.model';
import { removeSpaces } from '@shared/utilities/string';

@Component({
	selector: 'hyr-benefits-main-inputs',
	templateUrl: './benefits-main-inputs.component.html',
	styleUrls: ['./benefits-main-inputs.component.scss'],
})
export class BenefitsMainInputsComponent implements OnInit {
	constructor(
		private salaryBenefitsService: SalaryBenefitsService,
		private inputsGenerator: InputsGeneratorService,
		private salaryScaleService: SalaryScaleService,
		private countriesAndCitiesService: CountriesAndCitiesService,
		private orgStructureService: OrgStructureService,
	) {}

	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() action = 'create';
	@Input() atLeastOneUnitRequired = false;
	@Input() benefitDetails!: BenefitItem;
	salaryScaleLevelInputs: any = [];
	selectedCountryId = '';
	offerLettersInput = new Dropdown({
		key: 'offerLetters',
		label: 'settings.offer_settings.organization_structure',
		options: [],
		validation: {
			required: true,
		},
		config: {
			isSearchable: true,
		},
	});
	orgStructure = new Dropdown({
		key: 'org_structure',
		label: 'settings.offer_settings.organization_structure',
		options: [],
		validation: {
			required: true,
		},
		config: {
			isSearchable: true,
		},
	});
	country = new Dropdown({
		key: 'country',
		label: 'settings.offer_settings.country',
		options: [],
		validation: {
			required: true,
		},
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
		validation: {
			required: true,
		},
		config: {
			isSearchable: true,
		},
	});
	nationality = new Dropdown({
		key: 'nationality',
		label: 'settings.offer_settings.candidate_nationality',
		options: [],
		validation: {
			required: true,
		},
		config: {
			isSearchable: true,
		},
	});
	levelSchemas: any = [];

	ngOnInit(): void {
		this.getSalaryScaleLevels();
		this.getOrgStructuresList();
		this.getCountriesList();
		this.getNationalitiesList();
		this.generateMainInfoControls();
	}

	generateMainInfoControls(): void {
		// init data in update case
		if (this.benefitDetails && this.action === 'update') {
			this.country.value = this.benefitDetails.countries[0]._id;
			this.city.value = this.benefitDetails.cities[0]._id;
			this.nationality.value = this.benefitDetails.candidate_nationalities[0]._id;
			this.orgStructure.value = this.benefitDetails.organization_structure._id;
		}

		this.formGroup.addControl(
			'mainInfo',
			this.inputsGenerator.generateFormGroup([this.orgStructure, this.country, this.city, this.nationality]),
		);
	}

	get salaryScaleLevels(): FormArray {
		return this.formGroup.get('salaryScaleLevels') as FormArray;
	}

	levelGroup(index: number): FormGroup {
		return this.salaryScaleLevels.controls[index] as FormGroup;
	}

	get mainInfo(): FormGroup {
		return this.formGroup.get('mainInfo') as FormGroup;
	}

	getSalaryScaleLevels(): void {
		this.salaryScaleService.getSalaryScaleLevels().subscribe((scalesLevelsList: SalaryScaleLevel[]) => {
			this.generateSalaryScaleLevelsDropDowns(scalesLevelsList);
		});
	}

	getLevelFormInput(level: SalaryScaleLevel): FormControl {
		const schema = new Dropdown({
			key: this.getLevelControlName(level),
			label: level.name,
			config: {
				classes: 'w-100',
			},
		});

		return this.inputsGenerator.generateFormControl(schema);
	}

	getLevelControlName(level: SalaryScaleLevel): string {
		return removeSpaces(level.name) + level.order;
	}

	generateSalaryScaleLevelsDropDowns(scalesLevelsList: SalaryScaleLevel[]): void {
		scalesLevelsList.forEach((scaleLevel: SalaryScaleLevel, index: number) => {
			this.salaryScaleLevels.push(
				new FormGroup({
					name: this.inputsGenerator.generateFormControl(this.salaryScaleLevelInputs),
				}),
			);

			this.salaryBenefitsService.fillDropDownOptions(scaleLevel.units).then((list: any) => {
				this.levelSchemas.push(
					new Dropdown({
						key: 'salaryScaleLevel',
						label: scaleLevel.name,
						value: this.benefitDetails?.salary_scale_units[index]?._id,
						placeholder: '',
						options: list.map((unit: any) => {
							return {
								id: index,
								key: unit.key,
								value: unit.value,
							};
						}),
						config: {
							readonly: true,
						},
					}),
				);

				this.salaryScaleLevelInputs.push(this.levelSchemas[index]);

				this.validateSalaryScalesLevels();
			});
		});

		this.salaryScaleLevels.controls.forEach(level => {
			level.setValidators(() => {
				return this.oneUnitRequired();
			});
		});
	}

	getOrgStructuresList(searchQuery: any = ''): any {
		this.orgStructureService.getAll({ name: searchQuery?.data?.term ? searchQuery?.data?.term : '' }).subscribe(
			(data: any) => {
				this.salaryBenefitsService.fillDropDownOptions(data.docs).then((list: any) => {
					if (this.orgStructure.config) {
						this.orgStructure = {
							...this.orgStructure,
							options: list,
							config: {
								isSearchable: true,
								currentOption: {
									id: this.benefitDetails ? 0 : -1,
									key: this.benefitDetails?.organization_structure._id,
									value: this.benefitDetails?.organization_structure.name,
								},
							},
						};
					}
				});
			},
			() => {},
		);
	}

	getCountriesList(searchQuery: any = ''): void {
		this.countriesAndCitiesService
			.getCountriesList({ name: searchQuery?.data?.term }, DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER)
			.subscribe((data: any) => {
				this.salaryBenefitsService.fillDropDownOptions(data.docs).then((list: any) => {
					if (this.country.config) {
						this.country = {
							...this.country,
							options: list,
							config: {
								isSearchable: true,
								currentOption: {
									id: this.benefitDetails ? 0 : -1,
									key: this.benefitDetails?.countries[0]._id,
									value: this.benefitDetails?.countries[0].job_post,
								},
							},
						};

						if (this.benefitDetails?.countries[0]._id) {
							this.selectedCountryId = this.benefitDetails?.countries[0]._id;
							this.getCitiesList();
						}
					}
				});
			});
	}

	getNationalitiesList(searchQuery: any = ''): void {
		this.countriesAndCitiesService
			.getCountriesList({ name: searchQuery?.data?.term }, DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER)
			.subscribe((data: any) => {
				this.salaryBenefitsService.fillDropDownOptions(data.docs).then((list: any) => {
					if (this.nationality.config) {
						this.nationality = {
							...this.nationality,
							options: list,
							config: {
								isSearchable: true,
								currentOption: {
									id: this.benefitDetails ? 0 : -1,
									key: this.benefitDetails?.candidate_nationalities[0]._id,
									value: this.benefitDetails?.candidate_nationalities[0].job_post,
								},
							},
						};
					}
				});
			});
	}

	getCitiesList(searchQuery: any = ''): void {
		this.countriesAndCitiesService
			.getCitiesList(
				this.selectedCountryId,
				{ name: searchQuery?.data?.term },
				DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
			)
			.subscribe((data: any) => {
				this.salaryBenefitsService.fillDropDownOptions(data.docs).then((list: any) => {
					if (this.city.config) {
						this.city = {
							...this.city,
							options: list,
							config: {
								isSearchable: true,
								currentOption: {
									id: this.benefitDetails ? 0 : -1,
									key: this.benefitDetails?.cities[0]._id,
									value: this.benefitDetails?.cities[0].job_post,
								},
							},
						};
					}
				});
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
		this.getCountriesList();
	}

	validateSalaryScalesLevels(): void {
		for (let index = 0; index < this.salaryScaleLevels.controls.length; index++) {
			if (this.levelSchemas && this.levelSchemas[index]) {
				this.levelSchemas[index].config.isReadOnly = false;
			}
		}

		// disable all next salary scales if previous one is empty
		for (let i = 0; i < this.salaryScaleLevels.controls.length; i++) {
			const level = this.salaryScaleLevels.controls[i];

			if (!level.value.name) {
				this.disableScaleLevelsInRange(i + 1, this.salaryScaleLevels.controls.length);
				break;
			}
		}
	}

	// disable all next salary scales if previous one is empty
	disableScaleLevelsInRange(from: number, to: number): void {
		for (let index = from; index < to; index++) {
			if (this.levelSchemas && this.levelSchemas[index]) {
				this.levelSchemas[index].config.isReadOnly = true;
			}
			this.levelGroup(index).setValue({ name: null });
		}
	}

	oneUnitRequired(): { [key: string]: any } | null {
		if (this.salaryScaleLevels.controls?.length) {
			const someHaveValue = this.salaryScaleLevels.controls.some(level => {
				return !!level.value.name && !level.value.name.length;
			});

			if (!someHaveValue) {
				return {
					required: true,
				};
			}
		}
		return null;
	}
}
