import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { IN_CHARGE } from '@shared/constants';
import { CheckListItem } from '@shared/models/stages.model';
import { DROPDOWN_VALUES_SECTION_TYPES } from '@shared/constants';
import { CountriesList } from '@shared/models/countries-and-cities.model';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { CountriesAndCitiesService } from '../../../dropdown-values/countries-and-cities/countries-and-cities.service';

@Component({
	selector: 'hyr-stage-checklist-item-form',
	templateUrl: './stage-checklist-item-form.component.html',
	styleUrls: ['./stage-checklist-item-form.component.scss'],
})
export class StageChecklistItemFormComponent implements OnInit, OnChanges {
	@Input() itemObject: CheckListItem | null = null;
	@Input() editMode = false;
	form: FormGroup | null = null;
	name: InputBase<string> = new TextBox({
		key: 'name',
		label: 'settings.stages_builder.item_name',
		placeholder: 'settings.stages_builder.enter_item_name',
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
	documentUpload: InputBase<boolean> = new Checkbox({
		key: 'document',
		label: 'settings.stages_builder.document_upload',
		placeholder: '',
		config: {
			hideTopLabel: true,
		},
	});
	twoWayUpload: InputBase<boolean> = new Checkbox({
		key: 'two_way_upload',
		label: 'settings.stages_builder.two_way_upload',
		placeholder: '',
		config: {
			hideTopLabel: true,
		},
	});
	uploadFromRecruiter: InputBase<boolean> = new Checkbox({
		key: 'uploadFromRecruiter',
		label: 'settings.stages_builder.recruiter',
		placeholder: '',
		config: {
			hideTopLabel: true,
		},
	});
	uploadFromAgency: InputBase<boolean> = new Checkbox({
		key: 'uploadFromAgency',
		label: 'settings.stages_builder.agency',
		placeholder: '',
		config: {
			hideTopLabel: true,
		},
	});
	uploadFromCandidate: InputBase<boolean> = new Checkbox({
		key: 'uploadFromCandidate',
		label: 'settings.stages_builder.candidate',
		placeholder: '',
		config: {
			hideTopLabel: true,
		},
	});
	inChargeRequiredError = false;
	selectedProjectLocations: any[] = [];
	selectedCandidateNationalities: any[] = [];

	constructor(
		public modal: NgbActiveModal,
		private inputsGeneratorService: InputsGeneratorService,
		private countriesAndCitiesService: CountriesAndCitiesService,
	) {}

	ngOnInit(): void {
		// here we need to load countries for both dropdown: nationality and project location and we need to make sure that the selected values are in the dropdown first 10 items, else we need to add them
		this.loadCountries({ term: '', field: 'both' }).subscribe(() => {
			this.itemObject?.selectedProjectLocations?.forEach((projectLocation: any) => {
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
			this.itemObject?.selectedCandidateNationalities?.forEach((nationality: any) => {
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
		this.buildForm();
		Promise.resolve().then(() => {
			if (this.itemObject) {
				this.fillFormWithCheckListItem(this.itemObject);
			}
		});
	}

	ngOnChanges(simpleChanges: SimpleChanges): void {
		if (this.itemObject && simpleChanges.itemObject?.currentValue) {
			this.fillFormWithCheckListItem(this.itemObject);
		}
	}

	fillFormWithCheckListItem(itemObject: CheckListItem): void {
		this.form?.patchValue({
			name: itemObject.name,
			projectLocations: this.itemObject?.selectedProjectLocations?.map(
				(projectLocation: any) => projectLocation?.key,
			),
			candidateNationalities: this.itemObject?.selectedCandidateNationalities?.map(
				(nationality: any) => nationality?.key,
			),
			document: itemObject.document,
			two_way_upload: itemObject.two_way_upload,
			uploadFromRecruiter: !!itemObject.incharge.find(inCharge => inCharge.includes('Recruiter')),
			uploadFromAgency: !!itemObject.incharge.find(inCharge => inCharge.includes('Agency')),
			uploadFromCandidate: !!itemObject.incharge.find(inCharge => inCharge.includes('Candidate')),
		});
		// set initial value for this.selectedProjectLocations and this.selectedCandidateNationalities
		this.selectedProjectLocations = this.itemObject?.selectedProjectLocations?.slice() || [];
		this.selectedCandidateNationalities = this.itemObject?.selectedCandidateNationalities?.slice() || [];
	}

	buildForm(): void {
		if (this.itemObject?.document) {
			this.form = this.inputsGeneratorService.generateFormGroup([
				this.name,
				this.documentUpload,
				this.twoWayUpload,
				this.uploadFromRecruiter,
				this.uploadFromAgency,
				this.uploadFromCandidate,
				this.projectLocations,
				this.candidateNationalities,
			]);
		} else {
			this.form = this.inputsGeneratorService.generateFormGroup([
				this.name,
				this.documentUpload,
				this.uploadFromRecruiter,
				this.uploadFromAgency,
				this.uploadFromCandidate,
				this.projectLocations,
				this.candidateNationalities,
			]);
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

	documentUploadUpdated($event: any): void {
		if ($event.control.value) {
			this.form?.addControl(
				this.twoWayUpload.key,
				this.inputsGeneratorService.generateFormControl(this.twoWayUpload),
			);
		} else {
			this.form?.removeControl(this.twoWayUpload.key);
		}
		this.inChargeCheckBoxUpdated();
	}

	inChargeCheckBoxUpdated(): void {
		const formValue = this.form?.value;
		this.form?.get(this.uploadFromCandidate.key)?.enable();
		this.form?.get(this.uploadFromAgency.key)?.enable();
		this.form?.get(this.uploadFromRecruiter.key)?.enable();
		if (formValue[this.twoWayUpload.key]) {
			if (formValue[this.uploadFromRecruiter.key] && formValue[this.uploadFromAgency.key]) {
				this.form?.get(this.uploadFromCandidate.key)?.disable();
			} else if (formValue[this.uploadFromRecruiter.key] && formValue[this.uploadFromCandidate.key]) {
				this.form?.get(this.uploadFromAgency.key)?.disable();
			} else if (formValue[this.uploadFromAgency.key] && formValue[this.uploadFromCandidate.key]) {
				this.form?.get(this.uploadFromRecruiter.key)?.disable();
			}
		}
	}

	closePopup(): void {
		this.form?.markAllAsTouched();
		this.inChargeRequiredError = !this.isInChargeValid();
		if (this.form?.valid && !this.inChargeRequiredError) {
			this.modal.close({
				_id: this.itemObject?._id,
				name: this.form.value.name,
				document: !!this.form.value.document,
				two_way_upload: !!this.form.value.two_way_upload,
				incharge: this.getInCharge(this.form.value),
				selectedProjectLocations: this.selectedProjectLocations,
				selectedCandidateNationalities: this.selectedCandidateNationalities,
			});
		}
	}

	isInChargeValid(): boolean {
		const incharge = this.getInCharge(this.form?.value);
		// if we have two way upload checked, then we need it ti be exactly two incharge
		if (incharge && this.form?.value[this.twoWayUpload.key]) {
			return incharge.length === 2;
		}
		// else one incharge at least required
		return !!incharge.length;
	}

	getInCharge(checkListItem: any): string[] {
		const inCharge = [];
		if (checkListItem.uploadFromRecruiter) {
			inCharge.push(IN_CHARGE.RECRUITER);
		}
		if (checkListItem.uploadFromAgency) {
			inCharge.push(IN_CHARGE.AGENCY);
		}
		if (checkListItem.uploadFromCandidate) {
			inCharge.push(IN_CHARGE.CANDIDATE);
		}
		return inCharge;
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
