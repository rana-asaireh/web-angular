import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { DROPDOWN_VALUES_SECTION_TYPES } from '@shared/constants';
import { CountriesList } from '@shared/models/countries-and-cities.model';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { CountriesAndCitiesService } from '../../../dropdown-values/countries-and-cities/countries-and-cities.service';

@Component({
	selector: 'hyr-stage-action-category-form',
	templateUrl: './stage-action-category-form.component.html',
	styleUrls: ['./stage-action-category-form.component.scss'],
})
export class StageActionCategoryFormComponent implements OnInit, OnChanges {
	@Input() categoryObject: any = {};
	@Input() editMode = false;
	form: FormGroup | null = null;
	name: InputBase<string> = new TextBox({
		key: 'name',
		label: 'settings.stages_builder.category_name',
		placeholder: 'settings.stages_builder.enter_category_name',
		validation: {
			required: true,
		},
	});
	projectLocation: InputBase<string> = new Dropdown({
		key: 'projectLocation',
		label: 'settings.stages_builder.project_location',
		value: this.form?.value.projectLocation,
		options: [],
		config: {
			isSearchable: true,
		},
	});
	candidateNationality: InputBase<string> = new Dropdown({
		key: 'candidateNationality',
		label: 'settings.stages_builder.candidate_nationality',
		value: this.form?.value.candidateNationality,
		options: [],
		config: {
			isSearchable: true,
		},
	});
	selectedProjectLocation: any = null;
	selectedCandidateNationality: any = null;

	constructor(
		private inputsGeneratorService: InputsGeneratorService,
		public modal: NgbActiveModal,
		private countriesAndCitiesService: CountriesAndCitiesService,
	) {}

	ngOnInit(): void {
		this.buildForm();

		Promise.resolve().then(() => {
			if (this.categoryObject && this.form) {
				this.form.patchValue({
					name: this.categoryObject.name,
					projectLocation: this.categoryObject.selectedProjectLocation?.key,
					candidateNationality: this.categoryObject.selectedCandidateNationality?.key,
				});
			}
			// here we need to load countries for both dropdown: nationality and project location and we need to make sure that the selected values are in the dropdown first 10 items, else we need to add them
			this.loadCountries({ term: '', field: 'both' }).subscribe(() => {
				if (this.categoryObject.selectedProjectLocation) {
					const nationalityExist = this.projectLocation.options?.find(country => {
						return country.key === this.categoryObject.selectedProjectLocation.key;
					});
					if (!nationalityExist) {
						this.projectLocation.options?.push({
							id: this.projectLocation.options.length,
							key: this.categoryObject.selectedProjectLocation.key,
							value: this.categoryObject.selectedProjectLocation.value,
						});
					}
				}
				if (this.categoryObject.selectedCandidateNationality) {
					const nationalityExist = this.candidateNationality.options?.find(country => {
						return country.key === this.categoryObject.selectedCandidateNationality.key;
					});
					if (!nationalityExist) {
						this.candidateNationality.options?.push({
							id: this.candidateNationality.options.length,
							key: this.categoryObject.selectedCandidateNationality.key,
							value: this.categoryObject.selectedCandidateNationality.value,
						});
					}
				}
			});
		});
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes.formInitialValue?.currentValue && this.form) {
			this.form.patchValue(changes.formInitialValue.currentValue);
		}
	}

	buildForm(): void {
		this.form = this.inputsGeneratorService.generateFormGroup([
			this.name,
			this.projectLocation,
			this.candidateNationality,
		]);
	}

	closePopup(): void {
		this.form?.markAllAsTouched();
		if (this.form?.valid) {
			this.modal.close({
				...this.categoryObject,
				name: this.form.value.name,
				selectedProjectLocation: this.selectedProjectLocation,
				selectedCandidateNationality: this.selectedCandidateNationality,
				checkList: [],
			});
		}
	}

	loadCountries(option: { term: string; field: string }): Observable<CountriesList> {
		return this.countriesAndCitiesService
			.getCountriesList({ name: option.term }, DROPDOWN_VALUES_SECTION_TYPES.JOB_POST)
			.pipe(
				map(response => {
					if (option.field === 'projectLocation' || option.field === 'both') {
						this.projectLocation.options?.splice(
							0,
							this.projectLocation.options?.length || 0,
							...response.docs.map((fieldObject: any, index: number) => {
								return {
									id: index,
									key: fieldObject._id,
									value: fieldObject.job_post,
								};
							}),
						);
						if (this.form?.value.projectLocation) {
							// check if the location exit in the current page
							const exitingOption = this.projectLocation.options?.find(projectLocationOption => {
								return projectLocationOption.id === this.form?.value.projectLocation;
							});
							if (!exitingOption) {
							}
						}
					}
					if (option.field === 'candidateNationality' || option.field === 'both') {
						this.candidateNationality.options?.splice(
							0,
							this.candidateNationality.options?.length || 0,
							...response.docs.map((fieldObject: any, index: number) => {
								return {
									id: index,
									key: fieldObject._id,
									value: fieldObject.job_post,
								};
							}),
						);
					}
					return response;
				}),
			);
	}

	projectLocationChanged($event: any): void {
		this.selectedProjectLocation = this.projectLocation.options?.find(option => {
			return option.key === $event.id;
		});
	}
	candidateNationalityChanged($event: any): void {
		this.selectedCandidateNationality = this.projectLocation.options?.find(option => {
			return option.key === $event.id;
		});
	}
}
