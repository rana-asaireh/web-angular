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
	projectLocations: InputBase<string> = new Dropdown({
		key: 'projectLocations',
		label: 'settings.stages_builder.project_locations',
		value: this.form?.value.projectLocations,
		options: [],
		config: {
			isSearchable: true,
			multiple: true,
		},
	});
	candidateNationalities: InputBase<string> = new Dropdown({
		key: 'candidateNationalities',
		label: 'settings.stages_builder.candidate_nationalities',
		value: this.form?.value.candidateNationalities,
		options: [],
		config: {
			isSearchable: true,
			multiple: true,
		},
	});
	selectedProjectLocations: any[] = [];
	selectedCandidateNationalities: any[] = [];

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
					projectLocations: this.categoryObject.selectedProjectLocations?.map(
						(projectLocation: any) => projectLocation?.key,
					),
					candidateNationalities: this.categoryObject.selectedCandidateNationalities?.map(
						(nationality: any) => nationality?.key,
					),
				});

				// set initial value for this.selectedProjectLocations and this.selectedCandidateNationalities
				this.selectedProjectLocations = this.categoryObject.selectedProjectLocations?.slice() || [];
				this.selectedCandidateNationalities = this.categoryObject.selectedCandidateNationalities?.slice() || [];
			}
			// here we need to load countries for both dropdown: nationality and project location and we need to make sure that the selected values are in the dropdown first 10 items, else we need to add them
			this.loadCountries({ term: '', field: 'both' }).subscribe(() => {
				this.categoryObject.selectedProjectLocations?.forEach((projectLocation: any) => {
					const projectLocationExist = this.projectLocations.options?.find(country => {
						return country.key === projectLocation.key;
					});
					if (!projectLocationExist) {
						this.projectLocations.options?.push({
							id: this.projectLocations.options.length,
							key: projectLocation.key,
							value: projectLocation.value,
						});
					}
				});
				this.categoryObject.selectedCandidateNationalities?.forEach((nationality: any) => {
					const nationalityExist = this.candidateNationalities.options?.find(country => {
						return country.key === nationality.key;
					});
					if (!nationalityExist) {
						this.candidateNationalities.options?.push({
							id: this.candidateNationalities.options.length,
							key: nationality.key,
							value: nationality.value,
						});
					}
				});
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
			this.projectLocations,
			this.candidateNationalities,
		]);
	}

	closePopup(): void {
		this.form?.markAllAsTouched();
		if (this.form?.valid) {
			this.modal.close({
				...this.categoryObject,
				name: this.form.value.name,
				selectedProjectLocations: this.selectedProjectLocations,
				selectedCandidateNationalities: this.selectedCandidateNationalities,
				checkList: [],
			});
		}
	}

	loadCountries(option: { term: string; field: string }): Observable<CountriesList> {
		return this.countriesAndCitiesService
			.getCountriesList({ name: option.term }, DROPDOWN_VALUES_SECTION_TYPES.JOB_POST)
			.pipe(
				map(response => {
					if (option.field === 'projectLocations' || option.field === 'both') {
						this.projectLocations.options?.splice(
							0,
							this.projectLocations.options?.length || 0,
							...response.docs.map((fieldObject: any, index: number) => {
								return {
									id: index,
									key: fieldObject._id,
									value: fieldObject.job_post,
								};
							}),
						);
					}
					if (option.field === 'candidateNationalities' || option.field === 'both') {
						this.candidateNationalities.options?.splice(
							0,
							this.candidateNationalities.options?.length || 0,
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

	projectLocationsChanged($event: any): void {
		$event.id.forEach((id: string) => {
			const addedProjectLocation = this.projectLocations.options?.find(option => {
				return option.key === id;
			});
			if (addedProjectLocation) {
				this.selectedProjectLocations.push(addedProjectLocation);
			}
		});
		this.syncSelectedProjectLocations($event.id);
	}

	syncSelectedProjectLocations(locationsIds: string[]): void {
		this.selectedProjectLocations.forEach((selectedLocation, index) => {
			if (locationsIds.findIndex((locationId: string) => locationId === selectedLocation.key) < 0) {
				this.selectedProjectLocations.splice(index, 1);
			}
		});
		// make sure its unique
		this.selectedProjectLocations = this.uniqueDropdownResult(this.selectedProjectLocations);
	}

	projectLocationsCleared(): void {
		this.selectedProjectLocations = [];
	}

	candidateNationalitiesChanged($event: any): void {
		$event.id.forEach((id: string) => {
			const addedNationality = this.candidateNationalities.options?.find(option => {
				return option.key === id;
			});
			if (addedNationality) {
				this.selectedCandidateNationalities.push(addedNationality);
			}
		});
		this.syncSelectedCandidateNationalities($event.id);
	}

	syncSelectedCandidateNationalities(nationalitiesIds: string[]): void {
		this.selectedCandidateNationalities.forEach((nationality, index) => {
			if (nationalitiesIds.indexOf(nationality.key) < 0) {
				this.selectedCandidateNationalities.splice(index, 1);
			}
		});
		this.selectedCandidateNationalities = this.uniqueDropdownResult(this.selectedCandidateNationalities);
	}

	candidateNationalitiesCleared(): void {
		this.selectedCandidateNationalities = [];
	}

	uniqueDropdownResult(selectObjects: any[]): any[] {
		return selectObjects.filter(
			(obj: { key: string; value: string }, index: number, arrayItSelf: any[]) =>
				arrayItSelf.findIndex((item: { key: string; value: string }) => item.key === obj.key) === index,
		);
	}
}
