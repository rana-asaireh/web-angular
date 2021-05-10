import { Component, Input, OnInit } from '@angular/core';
import { SalaryScaleLevel } from '@shared/models/salary-scale.model';
import { SalaryBenefitsService } from '../../../service/salary-benefits.service';
import { FormArray, FormGroup } from '@angular/forms';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { SalaryScaleService } from '../../../../service/salary-scale.service';
import { DROPDOWN_VALUES_SECTION_TYPES } from '@shared/constants';
import { CountriesAndCitiesService } from '../../../../../../dropdown-values/countries-and-cities/countries-and-cities.service';
import { OrgStructureService } from '../../../../../../org-structure/service/org-structure.service';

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
	@Input() benefitDetails = null;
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
		},
	});
	city = new Dropdown({
		key: 'city',
		label: 'settings.offer_settings.city',
		options: [],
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

	ngOnInit(): void {
		this.getSalaryScaleLevels();
		this.getOrgStructuresList();
		this.getCountriesList();
		this.getNationalitiesList();
		if (!this.benefitDetails) {
			this.generateMainInfoControls();
		}
	}

	generateMainInfoControls(): void {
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

	generateSalaryScaleLevelsDropDowns(scalesLevelsList: SalaryScaleLevel[]): void {
		scalesLevelsList.forEach((scaleLevel: SalaryScaleLevel, index: number) => {
			this.salaryScaleLevels.push(
				new FormGroup({
					name: this.inputsGenerator.generateFormControl(this.salaryScaleLevelInputs),
				}),
			);

			this.salaryBenefitsService.fillDropDownOptions(scaleLevel.units).then((list: any) => {
				this.salaryScaleLevelInputs.push(
					new Dropdown({
						key: 'salaryScaleLevel',
						label: scaleLevel.name,
						value: '',
						placeholder: '',
						validation: {
							required: true,
						},
						options: list.map((unit: any) => {
							return {
								id: index,
								key: unit.key,
								value: unit.value,
							};
						}),
						config: {
							hideTopLabel: true,
						},
					}),
				);
			});
		});
	}

	getOrgStructuresList(searchQuery: any = ''): any {
		this.orgStructureService.getAll({ name: searchQuery?.data?.term ? searchQuery?.data?.term : '' }).subscribe(
			(data: any) => {
				this.salaryBenefitsService.fillDropDownOptions(data.docs).then((list: any) => {
					this.orgStructure.options = list;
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
					this.country.options = list;
				});
			});
	}

	getNationalitiesList(searchQuery: any = ''): void {
		this.countriesAndCitiesService
			.getCountriesList({ name: searchQuery?.data?.term }, DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER)
			.subscribe((data: any) => {
				this.salaryBenefitsService.fillDropDownOptions(data.docs).then((list: any) => {
					this.nationality.options = list;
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
					console.log(list);
					this.city.options = list;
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
}
