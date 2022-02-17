import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { DYNAMIC_DOCUMENT, HIDDEN_FIELDS, INPUT_BUILDER_TYPES } from '@shared/constants';
import { IN_CHARGE, VISA_MANAGEMENT } from '@shared/constants';
import { CheckListItem } from '@shared/models/stages.model';
import { DROPDOWN_VALUES_SECTION_TYPES } from '@shared/constants';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { InputBuilderService } from '@shared/components/input-builder/input-builder.service';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { ListService } from '../../../dropdown-values/list/list.service';
import { apiPaths } from '@shared/api-paths';
import { List } from '@shared/models/dropdown-values.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { DynamicDocumentService } from '../../../dynamic-document/dynamic-document.service';
import { DynamicDocumentsList } from '@shared/models/dynamic-document.model';

@Component({
	selector: 'hyr-stage-checklist-item-form',
	templateUrl: './stage-checklist-item-form.component.html',
	styleUrls: ['./stage-checklist-item-form.component.scss'],
})
export class StageChecklistItemFormComponent implements OnInit, OnChanges {
	@Input() itemObject: CheckListItem | null = null;
	@Input() editMode = false;
	form: FormGroup | null = null;
	availableInputTypes = [
		INPUT_BUILDER_TYPES.TEXT_INPUT,
		INPUT_BUILDER_TYPES.SINGLE_CHOICES,
		INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
		INPUT_BUILDER_TYPES.DATE,
	];
	DYNAMIC_DOCUMENT = DYNAMIC_DOCUMENT;
	hiddenFields = HIDDEN_FIELDS;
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
		options: [],
		config: {
			isSearchable: true,
			multiple: true,
		},
	});
	excludeProjectLocations: InputBase<boolean> = new Checkbox({
		key: 'exclude_project_locations',
		label: 'settings.stages_builder.exclude_project_locations',
		placeholder: '',
		config: {
			hideTopLabel: true,
		},
	});
	candidateNationalities: InputBase<string> = new Dropdown({
		key: 'candidateNationalities',
		label: 'settings.stages_builder.candidate_nationalities',
		options: [],
		config: {
			isSearchable: true,
			multiple: true,
		},
	});
	excludeCandidateNationalities: InputBase<boolean> = new Checkbox({
		key: 'exclude_candidate_nationalities',
		label: 'settings.stages_builder.exclude_candidate_nationalities',
		placeholder: '',
		config: {
			hideTopLabel: true,
		},
	});
	countryOfResidence: InputBase<string> = new Dropdown({
		key: 'countryOfResidence',
		label: 'settings.stages_builder.country_of_residence',
		options: [],
		config: {
			isSearchable: true,
			multiple: true,
		},
	});
	excludeCountriesOfResidence: InputBase<boolean> = new Checkbox({
		key: 'exclude_countries_of_residence',
		label: 'settings.stages_builder.exclude_countries_of_residence',
		placeholder: '',
		config: {
			hideTopLabel: true,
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
	availableForJobSeeker: InputBase<boolean> = new Checkbox({
		key: 'available_for_job_seeker',
		label: 'settings.stages_builder.available_for_job_seeker',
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
	dynamicDocument: InputBase<string> = new Dropdown({
		key: 'dynamic_document',
		label: 'settings.form_builder.dynamic_document',
		options: [],
		validation: {
			required: true,
		},
	});
	recruiterCanConfirm: InputBase<boolean> = new Checkbox({
		key: 'recruiterCanConfirm',
		label: 'settings.stages_builder.recruiter',
		placeholder: '',
		config: {
			hideTopLabel: true,
		},
	});
	agencyCanConfirm: InputBase<boolean> = new Checkbox({
		key: 'agencyCanConfirm',
		label: 'settings.stages_builder.agency',
		placeholder: '',
		config: {
			hideTopLabel: true,
		},
	});
	candidateCanConfirm: InputBase<boolean> = new Checkbox({
		key: 'candidateCanConfirm',
		label: 'settings.stages_builder.candidate',
		placeholder: '',
		config: {
			hideTopLabel: true,
		},
	});
	dynamicDocumentPage = 1;
	dynamicDocumentLastPage = 1;
	inChargeRequiredError = false;
	selectedProjectLocations: any[] = [];
	selectedCandidateNationalities: any[] = [];
	selectedCountryOfResidence: any[] = [];
	additionalInputOptions = [
		{
			key: VISA_MANAGEMENT,
			value: VISA_MANAGEMENT,
		},
		{
			key: DYNAMIC_DOCUMENT,
			value: DYNAMIC_DOCUMENT,
		},
	];

	constructor(
		public modal: NgbActiveModal,
		private inputsGeneratorService: InputsGeneratorService,
		private inputBuilderService: InputBuilderService,
		private listService: ListService,
		public websiteSettingsService: WebsiteSettingsService,
		private dynamicDocumentService: DynamicDocumentService,
	) {}

	ngOnInit(): void {
		// here we need to load countries for all dropdowns: nationality and project location and countryOfResidence and we need to make sure that the selected values are in the dropdown first 10 items, else we need to add them
		this.loadCountries({ term: '', field: 'all' }).subscribe(() => {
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
			this.itemObject?.selectedCountryOfResidence?.forEach((countryOfResidence: any) => {
				const countryOfResidenceExist = this.countryOfResidence.options?.find(country => {
					return country.key === countryOfResidence.key;
				});
				if (!countryOfResidenceExist) {
					this.countryOfResidence.options?.push({
						id: this.countryOfResidence.options.length,
						key: countryOfResidence.key,
						value: countryOfResidence.value,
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
			exclude_project_locations: this.itemObject?.exclude_project_locations,
			candidateNationalities: this.itemObject?.selectedCandidateNationalities?.map(
				(nationality: any) => nationality?.key,
			),
			exclude_candidate_nationalities: this.itemObject?.exclude_candidate_nationalities,
			countryOfResidence: this.itemObject?.selectedCountryOfResidence?.map(
				(countryOfResidence: any) => countryOfResidence?.key,
			),
			exclude_countries_of_residence: this.itemObject?.exclude_countries_of_residence,
			document: itemObject.document,
			two_way_upload: itemObject.two_way_upload,
			available_for_job_seeker: itemObject.available_for_job_seeker,
			uploadFromRecruiter: !!itemObject.incharge.find(inCharge => inCharge.includes('Recruiter')),
			uploadFromAgency: !!itemObject.incharge.find(inCharge => inCharge.includes('Agency')),
			uploadFromCandidate: !!itemObject.incharge.find(inCharge => inCharge.includes('Candidate')),
			dynamic_document: itemObject.input_definition?.dynamic_document,
			recruiterCanConfirm: !!itemObject.can_confirm?.find(canConfirm => canConfirm.includes('Recruiter')),
			agencyCanConfirm: !!itemObject.can_confirm?.find(canConfirm => canConfirm.includes('Agency')),
			candidateCanConfirm: !!itemObject.can_confirm?.find(canConfirm => canConfirm.includes('Candidate')),
		});
		this.twoWayUploadChanged();
		this.canConfirmCheckboxUpdated();
		// set initial value for this.selectedProjectLocations, this.selectedCandidateNationalities and for this.selectedCountryOfResidence
		this.selectedProjectLocations = this.itemObject?.selectedProjectLocations?.slice() || [];
		this.selectedCandidateNationalities = this.itemObject?.selectedCandidateNationalities?.slice() || [];
		this.selectedCountryOfResidence = this.itemObject?.selectedCountryOfResidence?.slice() || [];
	}

	buildForm(): void {
		if (this.itemObject?.document) {
			this.candidateCanConfirm.label = 'settings.stages_builder.can_confirm';
			this.form = this.inputsGeneratorService.generateFormGroup([
				this.name,
				this.documentUpload,
				this.twoWayUpload,
				this.availableForJobSeeker,
				this.uploadFromRecruiter,
				this.uploadFromAgency,
				this.uploadFromCandidate,
				this.projectLocations,
				this.excludeProjectLocations,
				this.candidateNationalities,
				this.excludeCandidateNationalities,
				this.countryOfResidence,
				this.excludeCountriesOfResidence,
				this.candidateCanConfirm,
			]);
		} else {
			this.candidateCanConfirm.label = 'settings.stages_builder.candidate';
			this.form = this.inputsGeneratorService.generateFormGroup([
				this.name,
				this.documentUpload,
				this.uploadFromRecruiter,
				this.uploadFromAgency,
				this.uploadFromCandidate,
				this.projectLocations,
				this.excludeProjectLocations,
				this.candidateNationalities,
				this.excludeCandidateNationalities,
				this.countryOfResidence,
				this.excludeCountriesOfResidence,
				this.availableForJobSeeker,
				this.recruiterCanConfirm,
				this.agencyCanConfirm,
				this.candidateCanConfirm,
			]);

			if (this.itemObject?.input_definition?.type === DYNAMIC_DOCUMENT) {
				this.form.addControl(
					this.dynamicDocument.key,
					this.inputsGeneratorService.generateFormControl(this.dynamicDocument),
				);
				this.loadDynamicDocuments();
			}
		}
	}

	loadCountries(option: { term: string; field: string }): Observable<List> {
		return this.listService
			.getList(
				apiPaths.admin.dropdownValues.countries,
				{ name: option.term },
				DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
			)
			.pipe(
				map(response => {
					if (option.field === 'projectLocations' || option.field === 'all') {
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
					if (option.field === 'candidateNationalities' || option.field === 'all') {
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
					if (option.field === 'countryOfResidence' || option.field === 'all') {
						this.countryOfResidence.options?.splice(
							0,
							this.countryOfResidence.options?.length || 0,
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
		if ($event.control?.value) {
			this.form?.addControl(
				this.twoWayUpload.key,
				this.inputsGeneratorService.generateFormControl(this.twoWayUpload),
			);
			this.form?.addControl(
				this.availableForJobSeeker.key,
				this.inputsGeneratorService.generateFormControl(this.availableForJobSeeker),
			);
			this.form?.removeControl(this.recruiterCanConfirm.key);
			this.form?.removeControl(this.agencyCanConfirm.key);
			this.candidateCanConfirm.label = 'settings.stages_builder.can_confirm';
		} else {
			this.form?.removeControl(this.twoWayUpload.key);
			this.form?.removeControl(this.availableForJobSeeker.key);
			this.form?.addControl(
				this.recruiterCanConfirm.key,
				this.inputsGeneratorService.generateFormControl(this.recruiterCanConfirm),
			);
			this.form?.addControl(
				this.agencyCanConfirm.key,
				this.inputsGeneratorService.generateFormControl(this.agencyCanConfirm),
			);
			this.candidateCanConfirm.label = 'settings.stages_builder.candidate';
		}
		this.inChargeCheckBoxUpdated();
		this.availableForJobSeekerUpdated();
		this.canConfirmCheckboxUpdated();
	}

	twoWayUploadChanged(): void {
		const formValue = this.form?.getRawValue();
		if (formValue[this.twoWayUpload.key]) {
			// we need to check recruiter by default, and uncheck others, and disable recruiter
			this.form?.get(this.uploadFromRecruiter.key)?.disable();
			this.form?.patchValue({
				[this.uploadFromRecruiter.key]: true,
			});
			// uncheck candidate if all checked
			if (formValue[this.uploadFromAgency.key] && formValue[this.uploadFromCandidate.key]) {
				this.form?.patchValue({
					[this.uploadFromCandidate.key]: false,
				});
			}
			this.form?.removeControl(this.availableForJobSeeker.key);
		} else {
			this.form?.addControl(
				this.availableForJobSeeker.key,
				this.inputsGeneratorService.generateFormControl(this.availableForJobSeeker),
			);
		}
		this.inChargeCheckBoxUpdated();
	}

	inChargeCheckBoxUpdated(): void {
		const formValue = this.form?.getRawValue();
		// enable if not two way uploads
		if (!formValue[this.twoWayUpload.key]) {
			this.form?.get(this.uploadFromRecruiter.key)?.enable();
		}
		this.form?.get(this.uploadFromAgency.key)?.enable();
		this.form?.get(this.uploadFromCandidate.key)?.enable();
		if (formValue[this.twoWayUpload.key]) {
			if (formValue[this.uploadFromRecruiter.key] && formValue[this.uploadFromAgency.key]) {
				this.form?.get(this.uploadFromCandidate.key)?.disable();
			} else if (formValue[this.uploadFromRecruiter.key] && formValue[this.uploadFromCandidate.key]) {
				this.form?.get(this.uploadFromAgency.key)?.disable();
			} else if (formValue[this.uploadFromAgency.key] && formValue[this.uploadFromCandidate.key]) {
				this.form?.get(this.uploadFromRecruiter.key)?.disable();
			}
		}

		if (formValue[this.uploadFromRecruiter.key]) {
			this.form?.get(this.recruiterCanConfirm.key)?.disable();
		} else {
			this.form?.get(this.recruiterCanConfirm.key)?.enable();
		}

		if (formValue[this.uploadFromAgency.key]) {
			this.form?.get(this.agencyCanConfirm.key)?.disable();
		} else {
			this.form?.get(this.agencyCanConfirm.key)?.enable();
		}

		if (formValue[this.uploadFromCandidate.key]) {
			this.form?.get(this.candidateCanConfirm.key)?.disable();
		} else {
			this.form?.get(this.candidateCanConfirm.key)?.enable();
		}
	}

	availableForJobSeekerUpdated(): void {
		const formValue = this.form?.getRawValue();
		if (formValue.document && !formValue.available_for_job_seeker) {
			this.form?.removeControl(this.candidateCanConfirm.key);
		} else {
			this.form?.addControl(
				this.candidateCanConfirm.key,
				this.inputsGeneratorService.generateFormControl(this.candidateCanConfirm),
			);
		}
		this.inChargeCheckBoxUpdated();
	}

	canConfirmCheckboxUpdated(): void {
		const formValue = this.form?.getRawValue();
		if (formValue[this.recruiterCanConfirm.key]) {
			this.form?.get(this.uploadFromRecruiter.key)?.disable();
		} else {
			this.form?.get(this.uploadFromRecruiter.key)?.enable();
		}

		if (formValue[this.agencyCanConfirm.key]) {
			this.form?.get(this.uploadFromAgency.key)?.disable();
		} else {
			this.form?.get(this.uploadFromAgency.key)?.enable();
		}

		if (formValue[this.candidateCanConfirm.key]) {
			this.form?.get(this.uploadFromCandidate.key)?.disable();
		} else {
			this.form?.get(this.uploadFromCandidate.key)?.enable();
		}
	}
	closePopup(): void {
		this.form?.markAllAsTouched();
		if (
			this.form?.value.uploadFromCandidate &&
			!this.form?.value.uploadFromAgency &&
			!this.form?.value.uploadFromRecruiter
		) {
			this.form?.removeControl(this.candidateCanConfirm.key);
			this.form?.removeControl(this.availableForJobSeeker.key);
		}
		this.inChargeRequiredError = !this.isInChargeValid();
		if (this.form?.valid && !this.inChargeRequiredError) {
			const formValue = this.form.getRawValue();
			const isDocument = !!formValue.document;
			this.modal.close({
				_id: this.itemObject?._id,
				name: formValue.name,
				document: isDocument,
				two_way_upload: !!formValue.two_way_upload,
				available_for_job_seeker: !!formValue.available_for_job_seeker,
				incharge: this.getInCharge(formValue),
				can_confirm: this.getCanConfirm(formValue),
				...(!isDocument && { input_definition: this.getInputDefinition() }),
				selectedProjectLocations: this.selectedProjectLocations,
				exclude_project_locations: !!formValue.exclude_project_locations,
				exclude_candidate_nationalities: !!formValue.exclude_candidate_nationalities,
				exclude_countries_of_residence: !!formValue.exclude_countries_of_residence,
				selectedCandidateNationalities: this.selectedCandidateNationalities,
				selectedCountryOfResidence: this.selectedCountryOfResidence,
			});
		}
	}

	isInChargeValid(): boolean {
		const incharge = this.getInCharge(this.form?.getRawValue());
		// if we have two way upload checked, then we need it to be exactly two incharge
		if (incharge && this.form?.getRawValue()[this.twoWayUpload.key]) {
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

	getCanConfirm(checkListItem: any): string[] {
		const canConfirm = [];
		if (checkListItem.recruiterCanConfirm) {
			canConfirm.push(IN_CHARGE.RECRUITER);
		}
		if (checkListItem.agencyCanConfirm) {
			canConfirm.push(IN_CHARGE.AGENCY);
		}
		if (checkListItem.candidateCanConfirm) {
			canConfirm.push(IN_CHARGE.CANDIDATE);
		}
		return canConfirm;
	}

	countriesChanged($event: any, inputKey: string, selectedArrayField: string, excludeCheckbox: string): void {
		$event.id.forEach((id: string) => {
			const addedProjectLocation = this[inputKey].options?.find((option: any) => {
				return option.key === id;
			});
			if (addedProjectLocation) {
				this[selectedArrayField].push(addedProjectLocation);
			}
		});
		this.syncSelectedCountries($event.id, selectedArrayField);
		console.log(excludeCheckbox);
		/* if (!$event.id?.length && this.form) {
			this.form.controls[this[excludeCheckbox].key]?.setValue(false);
			this.form.controls[this[excludeCheckbox].key]?.disable();
		} else if (this.form) {
			this.form.controls[this[excludeCheckbox].key]?.enable();
		} */
	}

	selectedCountryCleared(field: string, excludeCheckbox: string): void {
		this[field] = [];
		console.log(excludeCheckbox);
		/* if (this.form) {
			this.form.controls[this[excludeCheckbox].key]?.setValue(false);
			this.form.controls[this[excludeCheckbox].key]?.disable();
		} */
	}

	syncSelectedCountries(countriesIds: string[], field: string): void {
		this[field].forEach((nationality: any, index: number) => {
			if (countriesIds.indexOf(nationality.key) < 0) {
				this[field].splice(index, 1);
			}
		});
		this[field] = this.uniqueDropdownResult(this[field]);
	}

	uniqueDropdownResult(selectObjects: any[]): any[] {
		return selectObjects.filter(
			(obj: { key: string; value: string }, index: number, arrayItSelf: any[]) =>
				arrayItSelf.findIndex((item: { key: string; value: string }) => item.key === obj.key) === index,
		);
	}

	inputTypeChanged($event: any): void {
		if ($event.id === DYNAMIC_DOCUMENT) {
			this.form?.addControl(
				this.dynamicDocument.key,
				this.inputsGeneratorService.generateFormControl(this.dynamicDocument),
			);
			this.loadDynamicDocuments();
		} else {
			this.form?.removeControl(this.dynamicDocument.key);
		}
	}

	dynamicDocumentsDropdownScrollEnd(): void {
		if (this.dynamicDocumentPage >= this.dynamicDocumentLastPage) {
			return;
		}
		this.dynamicDocumentPage++;
		this.loadDynamicDocuments(true);
	}

	loadDynamicDocuments(nextPage = false): void {
		this.dynamicDocumentService
			.getAll({ page: this.dynamicDocumentPage })
			.subscribe((data: DynamicDocumentsList) => {
				let options: {
					id: number;
					key: string;
					value: string;
				}[] = [];
				this.dynamicDocumentLastPage = data.totalPages;
				if (nextPage) {
					options = this.dynamicDocument.options || [];
				}
				options.push(
					...data.docs.map((document, index) => {
						return {
							id: index,
							key: document._id,
							value: document.name,
						};
					}),
				);
				this.dynamicDocument.options = options;
			});
	}

	getInputDefinition(): DynamicInput {
		return this.inputBuilderService.formatPayLoad(this.form as FormGroup);
	}
}
