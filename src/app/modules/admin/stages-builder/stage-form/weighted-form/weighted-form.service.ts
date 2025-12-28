import { Injectable } from '@angular/core';
import { AbstractControl, FormArray, FormControl, FormGroup, Validators } from '@angular/forms';
import { DROPDOWN_VALUES_SECTION_TYPES, INPUT_BUILDER_TYPES, INPUT_DEPENDENCY_ACTIONS } from '@shared/constants/inputs';
import { Counter } from '@shared/components/form-inputs/components/counter/counter';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { CriteriaField, Stage, WeightedFormAutoCalculatedFields, WeightedFormField } from '@shared/models/stages.model';
import { Observable } from 'rxjs';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ToastService } from '@shared/services/toast/toast.service';
import { DynamicInput, Option } from '@shared/models/dynamic-input.model';
import { WeightedStageCriteriaFieldsModalComponent } from '@v2/weighted-stage-form/components/weighted-stage-criteria-fields-modal/weighted-stage-criteria-fields-modal.component';
import { getFieldTranslationPipe } from '@shared/pipes/get-field-translation.pipe';
import { ListService } from '@modules/admin/dropdown-values/list/list.service';
import { apiPaths } from '@shared/api-paths';
import { List } from '@shared/models/dropdown-values.model';

@Injectable({
	providedIn: 'root',
})
export class WeightedFormService {
	educationLevelsOptions?: Option[];
	inputsSchema: DynamicInput[] = [
		{
			key: 'weight',
			label: 'settings.stages_builder.weight',
			type: INPUT_BUILDER_TYPES.TEXT_INPUT,
			validations: {
				exists: true,
				isFloat: true,
				min: 0,
				max: 100,
			},
		},
		{
			key: 'nameInEnglish',
			label: 'settings.stages_builder.name_in_english',
			type: INPUT_BUILDER_TYPES.TEXT_INPUT,
			validations: {
				exists: true,
			},
			schemaConfig: {
				fieldVisibilityDependsOn: 'auto_calculated',
				action: INPUT_DEPENDENCY_ACTIONS.HIDE,
			},
			config: {
				removeControllerOnDestroy: true,
			},
		},

		{
			key: 'criteria_id',
			label: 'settings.stages_builder.criteria_name',
			type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
			options: [],
			config: {
				isSearchable: true,
				removeControllerOnDestroy: true,
			},
			validations: {
				exists: true,
			},
			schemaConfig: {
				fieldVisibilityDependsOn: 'auto_calculated',
				action: INPUT_DEPENDENCY_ACTIONS.SHOW,
			},
		},
		{
			key: 'nameInArabic',
			label: 'settings.stages_builder.name_in_arabic',
			type: INPUT_BUILDER_TYPES.TEXT_INPUT,
			validations: {
				exists: true,
			},
			schemaConfig: {
				fieldVisibilityDependsOn: 'auto_calculated',
				action: INPUT_DEPENDENCY_ACTIONS.HIDE,
			},
			config: {
				removeControllerOnDestroy: true,
			},
		},
		{
			key: 'editable',
			label: 'settings.stages_builder.editable',
			type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
			schemaConfig: {
				fieldVisibilityDependsOn: 'auto_calculated',
				action: INPUT_DEPENDENCY_ACTIONS.SHOW,
			},
			config: {
				isSwitch: false,
				hideTopLabel: true,
				removeControllerOnDestroy: true,
			},
		},
	];

	autoCalculated: DynamicInput = {
		key: 'auto_calculated',
		label: 'settings.stages_builder.auto_calculated',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			isSwitch: false,
			hideTopLabel: true,
			removeControllerOnDestroy: true,
		},
	};

	constructor(
		private inputsGenerator: InputsGeneratorService,
		private modalService: NgbModal,
		private translateService: TranslateService,
		private toastService: ToastService,
		private getFieldTranslation: getFieldTranslationPipe,
		private listService: ListService,
	) {}

	initializeNumberOfWeightedFormFields({ numberOfWeightedFields }: { numberOfWeightedFields: number }): Counter {
		return new Counter({
			key: 'numberOfWeightedFormFields',
			label: 'settings.stages_builder.number_of_fields',
			value: numberOfWeightedFields,
			config: {
				isDisabled: true,
			},
		});
	}

	initializeWeightedFormControls({
		formGroup,
		numberOfWeightedFormFields,
	}: {
		formGroup: FormGroup;
		numberOfWeightedFormFields: Counter;
	}): void {
		formGroup.addControl(
			'numberOfWeightedFormFields',
			this.inputsGenerator.generateFormControl(numberOfWeightedFormFields),
		);
		formGroup.addControl('weightedFormFields', new FormArray([]));
	}

	addWeightedFormField({
		formGroup,
		item,
		keys,
		controlName,
	}: {
		formGroup: FormGroup;
		controlName: string;
		item?: { [key: string]: string | number | boolean } | CriteriaField;
		keys: string[];
	}): void {
		const weightedFormFields = formGroup.get(controlName) as FormArray;
		const formGroupData: { [key: string]: AbstractControl } = {};
		keys.forEach(key => {
			formGroupData[key] = new FormControl(item?.[key], Validators.required);
		});
		const newFieldGroup = new FormGroup(formGroupData);
		weightedFormFields.push(newFieldGroup);
	}

	generateFormGroupWithWeightedFields({
		formGroup,
		weightedFieldsData,
		controlName,
	}: {
		formGroup: FormGroup;
		weightedFieldsData: WeightedFormField[];
		controlName: string;
	}): void {
		weightedFieldsData.forEach(({ weight, translations, auto_calculated, criteria_id, editable }) => {
			this.addWeightedFormField({
				formGroup,
				item: {
					weight,
					nameInEnglish: translations && translations.EN ? translations.EN.name ?? '' : '',
					nameInArabic: translations && translations.AR ? translations.AR.name ?? '' : '',
					auto_calculated: !!auto_calculated,
					editable: !!editable,
					criteria_id: criteria_id ?? '',
				},
				keys: !auto_calculated
					? ['weight', 'nameInEnglish', 'nameInArabic', 'auto_calculated']
					: ['weight', 'auto_calculated', 'criteria_id', 'editable'],
				controlName,
			});
		});
	}

	generateFormGroupWithFields({
		formGroup,
		controlName,
		criteriaFields,
	}: {
		formGroup: FormGroup;
		controlName: string;
		criteriaFields: CriteriaField[];
	}): void {
		if (!formGroup.get(controlName)) {
			formGroup.addControl(controlName, new FormArray([]));
		}
		criteriaFields?.forEach(criteria => {
			this.addWeightedFormField({ controlName, keys: ['id', 'point'], formGroup, item: criteria });
		});
	}

	removeWeightedFormItem(): Observable<{ submitted: boolean }> {
		return new Observable(subscribe => {
			const modal = this.modalService.open(ModalComponent, { centered: true });
			modal.componentInstance.body = this.translateService.instant(
				'settings.stages_builder.are_you_sure_you_want_to_delete',
			);
			modal.componentInstance.header = this.translateService.instant('others.delete');

			modal.result
				.then(() => {
					this.toastService.showToastMessage({
						message: this.translateService.instant('settings.stages_builder.deleted_successfully'),
					});
					subscribe.next({ submitted: true });
				})
				.catch(() => subscribe.next({ submitted: false }))
				.finally(() => subscribe.complete());
		});
	}

	openConfigurationModal({
		educationLevelsOptions,
		weightedFormAutoCalculatedFields,
		selectedDropdown,
		index,
		criteriaFields,
	}: {
		educationLevelsOptions: Option[];
		weightedFormAutoCalculatedFields: WeightedFormAutoCalculatedFields[];
		selectedDropdown: string;
		index: number;
		criteriaFields: CriteriaField[][];
	}): Observable<{ criteriaFields: CriteriaField[][] }> {
		return new Observable(subscriber => {
			const selectedDropdownObject = weightedFormAutoCalculatedFields.find(
				field => field._id === selectedDropdown,
			);
			const options: Option[] =
				selectedDropdownObject?.key === 'education_level'
					? educationLevelsOptions
					: selectedDropdownObject?.custom_options?.map(({ name, ...option }) => {
							return { _id: name, option: this.getFieldTranslation.transform(option) };
					  }) || [];
			const modalReference = this.modalService.open(WeightedStageCriteriaFieldsModalComponent);
			modalReference.componentInstance.options = options;
			modalReference.componentInstance.criteriaFields = criteriaFields[index] || [];
			modalReference.result
				.then(({ modifiedCriteriaFields }: { modifiedCriteriaFields: CriteriaField[] }) => {
					criteriaFields[index] = modifiedCriteriaFields;
					subscriber.next({ criteriaFields });
					subscriber.complete();
				})
				.catch(() => {
					subscriber.next({ criteriaFields });
					subscriber.complete();
				});
		});
	}

	getWeightedScoreSchema({ options }: { options: Option[] }): DynamicInput[] {
		return [
			{
				key: 'id',
				label: 'settings.stages_builder.name',
				type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
				options,
				validations: {
					exists: true,
				},
				config: {
					appendToRelativeWrapper: true,
					dropdownPosition: 'auto',
				},
			},
			{
				key: 'point',
				label: 'settings.stages_builder.points',
				type: INPUT_BUILDER_TYPES.TEXT_INPUT,
				validations: {
					exists: true,
					isFloat: true,
				},
			},
		];
	}

	fillCriteriaFields({ stageDetails }: { stageDetails: Stage }): CriteriaField[][] {
		const criteriaFieldsArray: CriteriaField[][] = [];
		(stageDetails.weighted_form_fields || []).forEach(({ criteria_fields }) => {
			criteriaFieldsArray.push(criteria_fields || []);
		});
		return criteriaFieldsArray;
	}

	canShowConfiguration({
		formControl,
		weightedFormAutoCalculatedFields,
	}: {
		formControl: AbstractControl;
		weightedFormAutoCalculatedFields: WeightedFormAutoCalculatedFields[];
	}): boolean {
		const { auto_calculated = false, criteria_id = null } = formControl.value || {};
		const selectedAutoCalculatedFieldDropdown = weightedFormAutoCalculatedFields.find(
			({ _id }) => criteria_id === _id,
		);
		return auto_calculated && selectedAutoCalculatedFieldDropdown?.with_configuration;
	}

	canShowWarningMessage({
		formControl,
		criteriaFields,
	}: {
		formControl: AbstractControl;
		criteriaFields: CriteriaField[];
	}): boolean {
		const { weight, auto_calculated } = formControl.value;
		return !!auto_calculated && weight < Math.max(...(criteriaFields?.map(({ point }) => +point) || []));
	}

	disableUsedOptions({ formArray, options }: { formArray: FormArray; options: Option[] }): Option[] {
		options.forEach(option => {
			option.disabled = false;

			if (formArray.controls.some(control => control?.value?.id === option._id)) {
				option.disabled = true;
			}
		});
		return options;
	}

	validateCriteriaFields({
		criteriaFields,
		formGroup,
	}: {
		criteriaFields: CriteriaField[][];
		formGroup: FormGroup | null;
	}): boolean {
		const { weightedFormFields = [] } = formGroup?.value ?? {};
		return !weightedFormFields.some(({ auto_calculated, weight }: WeightedFormField, index: number) => {
			return !!auto_calculated && weight < Math.max(...(criteriaFields[index]?.map(({ point }) => +point) || []));
		});
	}

	loadEducationLevels(): Observable<Option[]> {
		return new Observable(subscriber => {
			this.listService
				.getList(
					apiPaths.admin.dropdownValues.educationLevels,
					{ limit: 1000 },
					DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
				)
				.subscribe(educationLevels => {
					this.educationLevelsOptions = this.formatEducationLevelsOptions({
						items: educationLevels,
					});
					subscriber.next(this.educationLevelsOptions);
					subscriber.complete();
				});
		});
	}

	formatEducationLevelsOptions({ items }: { items: List }): Option[] {
		return items.docs.map(({ _id, job_seeker }) => {
			return { _id, option: job_seeker };
		});
	}
}
