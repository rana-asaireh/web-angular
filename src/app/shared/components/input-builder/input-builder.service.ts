import { Injectable } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Dependency, DynamicInput, SelectedDate } from '@shared/models/dynamic-input.model';
import { snakeCase } from '@shared/utilities/string';
import { isNotNullable } from '@shared/utilities/object';
import { INPUT_BUILDER_TYPES, INPUT_DEPENDENCY_ACTIONS, INPUT_DEPENDENCY_CONDITIONS } from '@shared/constants/inputs';
import { NOW } from '@shared/constants/general';
import { HttpClient } from '@angular/common/http';
import { apiPaths } from '@shared/api-paths';
import { Observable } from 'rxjs';
import { LANGUAGE } from '@shared/constants/website-settings';
import { ARABIC_ENGLISH_ALPHANUMERIC_REGEX } from '@shared/constants/regex';

@Injectable({
	providedIn: 'root',
})
export class InputBuilderService {
	constructor(private http: HttpClient) {}

	formatPayLoad(
		formGroup: FormGroup,
		inputData: DynamicInput | null = null,
		isWithTranslations = false,
		removeControllerOnDestroy = false,
		selectedJoiningDate?: SelectedDate[],
		isWithHint = false,
		defaultLanguage = LANGUAGE.EN,
	): DynamicInput {
		const formValues = formGroup.getRawValue();
		const { inputHintEN, inputHintAR, inputHintLink } = formValues;
		const label = isWithTranslations
			? defaultLanguage === LANGUAGE.EN
				? formValues.inputLabelEN
				: formValues.inputLabelAR
			: formValues.inputLabel;

		return {
			placeholder: formValues.inputPlaceHolder ? formValues.inputPlaceHolder.trim() : '',
			key: inputData?.key
				? inputData?.key
				: label
				? snakeCase(
						' ' +
							label +
							' ' +
							formValues.inputTypes +
							(formValues.inputTypes === INPUT_BUILDER_TYPES.TEXT_INPUT && formValues.isFloat
								? ' float'
								: '' +
								  (formValues.inputTypes === INPUT_BUILDER_TYPES.DROPDOWN_LIST && formValues.multiple
										? ' multiple'
										: '')),
				  )?.replace(ARABIC_ENGLISH_ALPHANUMERIC_REGEX, '')
				: snakeCase(formValues.inputKey)?.replace(ARABIC_ENGLISH_ALPHANUMERIC_REGEX, ''),
			label,
			...(isWithTranslations && {
				translations: {
					AR: {
						label: formValues.inputLabelAR,
					},
					EN: {
						label: formValues.inputLabelEN,
					},
				},
			}),
			type: formValues.inputTypes || INPUT_BUILDER_TYPES.FREE_TEXT,
			...(isNotNullable(formValues.multiple ?? inputData?.multiple) && {
				multiple: formValues.multiple ?? inputData?.multiple,
			}),
			validations: {
				exists: !!formValues.isRequired,
				isFloat: !!formValues.isFloat,
				isEmail: !!formValues.isEmail,
				...(isNotNullable(formValues.isUnique) && { isUnique: formValues.isUnique }),
				...(isNotNullable(formValues.number_of_characters) && {
					number_of_characters: formValues.number_of_characters,
				}),
				...(!!(isNotNullable(formValues.min) && (formValues.inputLength || formValues.min_date)) && {
					min: formValues.min,
				}),
				...(!!(isNotNullable(formValues.max) && (formValues.inputLength || formValues.max_date)) && {
					max: formValues.max,
				}),
				...(isNotNullable(formValues.accepted_upload_types) && { isIn: formValues.accepted_upload_types }),
				...(!!(isNotNullable(formValues.minAge) && (formValues.inputLength || formValues.minAge)) && {
					minAge: formValues.is_birth_date ? formValues.minAge : '',
				}),
				pattern: formValues.pattern || '',
				...(formValues.max_date && { max_date: NOW }),
				...(formValues.min_date && { min_date: NOW }),
			},
			config: {
				...(isNotNullable(inputData) && { ...inputData?.config }),
				...(isNotNullable(formValues.withBar) && { with_bar: formValues.withBar }),
				...(isNotNullable(formValues.vertical) && { vertical: formValues.vertical }),
				...(isNotNullable(formValues.dropdownValues) && { withDeleted: true }),
				...(isNotNullable(formValues.can_accept_custom_values) && {
					...(formValues.inputTypes === INPUT_BUILDER_TYPES.DROPDOWN_VALUES &&
						formValues.dropdownValues === 'skills' && {
							can_accept_custom_values: formValues.can_accept_custom_values,
						}),
					addTag: formValues.can_accept_custom_values,
				}),
				show_filter_as: formValues.show_filter_as,
				...(isNotNullable(formValues.minAge) && {
					custom_hint: formValues.is_birth_date ? `fields_list.minimum_age_is` : '',
					custom_hint_variable: formValues.is_birth_date ? formValues.minAge : '',
				}),
				...(isNotNullable(formValues.is_birth_date) && {
					is_birth_date: formValues.is_birth_date,
				}),
				...(formValues.inputTypes === INPUT_BUILDER_TYPES.TIME_PICKER && {
					setCurrentTimeAsValueForTimePicker: false,
				}),
				...(isNotNullable(formValues.prefix) && { prefix: formValues.prefix }),
				...(removeControllerOnDestroy && { removeControllerOnDestroy }),
				...(formValues.is_secondary_email && { is_secondary_email: formValues.is_secondary_email }),
				...(isWithHint && {
					hint: {
						name: inputHintEN || inputHintAR || '',
						translations: {
							AR: {
								name: inputHintAR || '',
							},
							EN: {
								name: inputHintEN || '',
							},
						},
						...(inputHintLink && { link: inputHintLink }),
					},
				}),
				...(isNotNullable(formValues.is_disabled_from_integration) && {
					is_disabled_from_integration: formValues.is_disabled_from_integration,
				}),
			},
			options: formValues.inputValues?.map((option: any) => {
				return {
					_id: option._id,
					option: option.choice,
					with_comment: option.withComment || false,
					with_checkbox: option.withCheckbox || false,
				};
			}),
			searchable: !!formValues.searchable,
			dropdown_values_key: formValues.dropdownValues,
			dependency: formValues.dependency,
			dynamic_document: formValues.dynamic_document,
			is_hospital: !!formValues.is_hospital,
			is_sensitive_data: !!formValues.is_sensitive_data,
			...(formValues.is_joining_date && {
				is_joining_date: !!formValues.is_joining_date,
			}),
			...(formValues.is_joining_date_time && {
				is_joining_date_time: !!formValues.is_joining_date_time,
			}),
			...((formValues.is_joining_date || formValues.is_joining_date_time) && {
				allowed_joining_days: selectedJoiningDate?.length
					? this.getSelectedDaysFromDates({ selectedDates: selectedJoiningDate })
					: formValues?.allowed_joining_days || [],
				selected_joining_dates: selectedJoiningDate,
			}),
			add_signature: !!formValues.add_signature,
			visible_to_internal_data_hub_view: !!formValues?.visible_to_internal_data_hub_view,
			maximum_number_of_references: formValues.maximum_number_of_references,
			minimum_number_of_references: formValues.minimum_number_of_references,
			default_value: formValues.default_value,
		};
	}

	getSelectedDaysFromDates({ selectedDates }: { selectedDates: SelectedDate[] | undefined }): number[] {
		return [...new Set(selectedDates?.map(({ day }) => day))];
	}

	checkIfAllDependenciesAreValid(dependencies: Dependency[]): boolean {
		return dependencies?.every((dependency: Dependency) => {
			return (
				((dependency.affected_field &&
					dependency.condition &&
					dependency.action &&
					dependency.action !== INPUT_DEPENDENCY_ACTIONS.SET_VALUE) ||
					(dependency.affected_field &&
						dependency.condition &&
						dependency.action === INPUT_DEPENDENCY_ACTIONS.SET_VALUE &&
						dependency.affected_field_value)) &&
				(dependency.condition === INPUT_DEPENDENCY_CONDITIONS.HAS_VALUE ||
					(dependency.condition === INPUT_DEPENDENCY_CONDITIONS.VALUE_EQUAL &&
						(dependency.affecting_field_value.length || dependency.affecting_field_value.year)) ||
					(dependency.condition === INPUT_DEPENDENCY_CONDITIONS.TWO_INPUTS_EQUALS_VALUE &&
						(dependency.affecting_field_value.length || dependency.affecting_field_value.year) &&
						dependency.other_field_to_be_equaled) ||
					(dependency.condition === INPUT_DEPENDENCY_CONDITIONS.TWO_INPUTS_SAME_VALUE &&
						dependency.other_field_to_be_equaled))
			);
		});
	}

	getCustomDropdownValueOptions(): Observable<string[]> {
		return this.http
			.get<string[]>(apiPaths.admin.dropdownValues.customDropdown)
			.pipe(customOptions => customOptions);
	}

	canAddCustomValues({ inputKey, form }: { inputKey?: string; form?: FormGroup }): boolean {
		return (
			['university_or_school', 'field_of_study'].includes(inputKey || '') ||
			form?.value?.dropdownValues === 'skills'
		);
	}
}
