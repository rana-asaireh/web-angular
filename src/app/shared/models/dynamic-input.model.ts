import { InputBase } from '@shared/components/form-inputs/input-base';
import { NgbDate, NgbTimeStruct } from '@ng-bootstrap/ng-bootstrap';
import { EffectAllowed } from 'ngx-drag-drop';
import { DROPDOWN_VALUES } from '@shared/constants/inputs';
import { fileUpload } from './file-upload.model';
import { DropdownPosition } from '@ng-select/ng-select';
import { breakPoints } from '@shared/constants/general';
import { FormArray } from '@angular/forms';
import { formInputSize } from './form-input.model';
import { TemplateRef } from '@angular/core';
import { Translation } from './translations.model';
import { Params } from '@angular/router';
import { Observable } from 'rxjs';
import { EditorConfig } from './editor.model';

export interface DynamicInput {
	_id?: string;
	placeholder?: string;
	key: string;
	dataSource?: string; // for use it in filling filter options from api
	label: string;
	subLabel?: string;
	type: string;
	options?: Option[];
	answer?: string[];
	comment?: string;
	multi_select?: boolean;
	dropdown_values_key?: DROPDOWN_VALUES | string;
	dropdown_values_type?: string;
	use_as_variable?: boolean;
	config?: DynamicInputConfigs;
	is_joining_date?: boolean; // for date input
	allowed_joining_days?: number[]; // for date input
	selected_joining_dates?: SelectedDate[]; // for date input
	value?: any;
	values?: any[]; // for populated answers
	dropdown_values_options_exist?: boolean;
	children?: DynamicInput[];
	validations?: Validations;
	allowed_effect?: EffectAllowed;
	pre_defined?: boolean;
	multiple?: boolean;
	deleted?: boolean;
	dependency?: Dependency[];
	translations?: Translation;
	keyReference?: number;
	isHidden?: boolean;
	isHiddenByCompoField?: boolean;
	flat_field?: boolean;
	dynamic_document?: string;
	searchable?: boolean;
	custom_field_path?: string;
	is_hospital?: boolean;
	isShowMore?: boolean;
	isShowDeleted?: boolean;
	schemaConfig?: SchemaConfig;
	is_card?: boolean;
	formatterKey?: string; // used to format profile schema builder fields
	isNew?: boolean;
	seconderyInputs?: DynamicInput[];
	currency?: string;
	is_sensitive_data?: boolean;
	visible_to_internal_data_hub_view?: boolean;
	maximum_number_of_references?: number;
	minimum_number_of_references?: number;
	is_joining_date_time?: boolean;
	add_signature?: boolean;
	accepted_upload_types?: string[];
	sectionKey?: string;
	default_value?: string;
}

export interface DynamicInputConfigs {
	showRequiredValidation?: boolean;
	is_hidden_for_dependency?: boolean;
	prefix?: string;
	hint?: FieldHint;
	mainHint?: string;
	isConvertedCurrency?: boolean;
	resetOnDisable?: boolean;
	hideTopLabel?: boolean;
	editorConfig?: EditorConfig;
	fileUploadBtnIcon?: string;
	labelTemplate?: TemplateRef<any>;
	is_secondary_email?: boolean;
	classes?: string;
	addTag?: boolean | ((term: string) => Promise<unknown>);
	labelClasses?: string;
	isSwitch?: boolean;
	switchSize?: string;
	is_disabled_from_integration?: boolean;
	size?: formInputSize;
	focus?: boolean;
	multiple?: boolean;
	markForCheck?: boolean;
	isReadOnly?: boolean;
	orderMaxLimit?: number;
	radioListClasses?: string;
	translationsPrefix?: string;
	labelTranslationVariables?: { [key: string]: string | number };
	defaultEmpty?: boolean;
	accepted_upload_types?: any;
	with_bar?: boolean;
	vertical?: boolean;
	enum?: true;
	dropdownPosition?: DropdownPosition;
	accept?: string;
	showPreviewContainer?: boolean;
	currentOption?: {};
	appendToRelativeWrapper?: boolean; // this for dropdowns..
	show_filter_as?: string;
	min?: number;
	max?: number;
	checkboxListClasses?: string;
	acceptMultiplePhoneControl?: boolean;
	extensions?: string[];
	isNgbRadio?: {};
	values?: any;
	withDeleted?: boolean;
	markDisabled?: (date: NgbDate) => boolean;
	days?: boolean; // Used for day picker
	customDatePicker?: boolean; // Used to change design Date picker
	selectedDates?: SelectedDates; // Used for select multiple dates
	can_accept_custom_values?: boolean;
	withCheckboxes?: boolean;
	closeOnSelect?: boolean;
	rows?: number;
	meridian?: boolean;
	spinners?: boolean;
	custom_hint?: string;
	custom_hint_variable?: any;
	icon?: string;
	is_birth_date?: boolean;
	cachedOptions?: Option[];
	disableAddTag?: boolean;
	filterStyle?: boolean;
	isFlat?: boolean;
	relatedRangeFilterKey?: string;
	fileUploadType?: fileUpload;
	fileUploadBtnSize?: string;
	block?: boolean;
	isCropEnabled?: boolean;
	isFilterField?: boolean;
	isStandalone?: boolean;
	isSearchable?: boolean;
	canClearAll?: boolean;
	isDisabled?: boolean;
	publicActionId?: string;
	fileMaxSize?: string;
	uploadButtonLabel?: string;
	disableResize?: boolean;
	autoResize?: boolean;
	maxRows?: number;
	setCurrentTimeAsValueForTimePicker?: boolean;
	customTagHint?: string;
	dropdownTextTurncate?: boolean;
	boldLabel?: boolean;
	radioStyle?: 'individualBackgroundWithColor' | 'containerBackground';
	horizontalOn?: breakPoints;
	dateType?: 'range' | 'single';
	isSearchableByApiDisabled?: boolean;
	withSameSize?: boolean;
	isWithClearAfterSelect?: boolean;
	asButton?: boolean;
	custom_error_msg?: string[];
	isWithCancelSelectedItemConfirmation?: boolean;
	datepickerPosition?: 'top-left' | 'top-right';
	placeHolder?: string;
	hideAddMoreButton?: boolean;
	ignoreBorderBetweenCompositeFields?: boolean;
	answerTemplate?: string;
	sliderRangeStep?: number;
	withTextInputsRange?: boolean;
	debounceTime?: number;
	numberOfAllowedDecimal?: number;
	removeControllerOnDestroy?: boolean;
	uploadStarted?: ({ fileKey }: { fileKey: string }) => void;
	fileUploaded?: () => void;
	uploadFailed?: () => void;
	isUploadedFilePublic?: boolean;
	with_order?: boolean;
	customValidator?: (file: File) => Observable<boolean>;
	clearable?: boolean;
}

export interface Validations {
	exists?: boolean;
	isEmail?: boolean;
	isUnique?: boolean;
	isFloat?: boolean;
	// TODO:add types
	max?: any;
	min?: any;
	isIn?: any;
	isBoolean?: boolean;
	pattern?: RegExp;
	minAge?: number;
	isInteger?: boolean;
	isPassword?: boolean;
	number_of_characters?: number;
	min_date?: 'now';
	max_date?: 'now';
	maxNumberLength?: number;
}

export interface Option {
	_id: string;
	option: string;
	label?: string;
	disabled?: boolean;
	with_comment?: boolean;
	with_checkbox?: boolean;
	secondary_label?: string | number;
	schemaConfig?: SchemaConfig;
	searchKeywords?: string;
	details?: any;
	translations?: Translation;
}

export interface Dependency {
	action: any;
	affected_field: any;
	affected_field_value: any;
	affecting_field_value: any;
	condition: any;
	other_field_to_be_equaled: any;
}
export interface IFullNgbTimeStruct extends NgbTimeStruct {
	hourIn12Format?: string;
}

export interface SelectedDate extends NgbDate {
	slots: FormArray;
	dateString: string;
}

export interface SelectedDates {
	[key: string]: SelectedDate;
}

export interface SearchEvent {
	data: {
		term: string;
	};
	input: InputBase;
}

export interface SchemaConfig {
	/* Hide filter sections or options using website setting keys for example
	Performance measurement takes two fields to show the section so we pass in
	['internal_database','performance_measurement_enabled']
	if both values are true the section will appear on the filter
	if one of them is false section will be hidden from the filter.*/
	dependsOnWebsiteSettingKeys?: string[];
	/* Important this property is used to make the filter check
	dependsOnWebsiteSettingsKeys property on the filter
	if not passed as true the filter will not check for
	website settings value and will always show the section/options
	*/
	fieldVisibilityDependsOn?: string;
	affectedFiltersToReset?: string[];
	deletedOptions?: string[];
	abilityToShowDeletedItems?: boolean;
	isCheckBoxShown?: boolean;
	min?: number;
	max?: number;
	scrollToEndEnabled?: boolean;
	currentPage?: number;
	isLastPage?: boolean;
	fullWidth?: boolean;
	hideSubTitle?: boolean;
	isSearchable?: boolean;
	affectedFiltersToResetWithPrefix?: string[];
	countryKey?: string;
	checkAffectedFiltersToResetOnSubmit?: boolean;
	isWithTextTruncate?: boolean;
	action?: string;
	params?: Params;
	defaultParams?: Record<string, string | boolean | string[]>;
	includeUrlQueryParams?: boolean;
	customDropdownSearchKey?: string;
	isAggregationInput?: boolean;
	hideFilterSection?: boolean;
	hidesAndResetsFiltersWhenHasValue?: string[];
}

export interface DateObjectFormat {
	year: number;
	month: number;
	day: number;
}

export interface DynamicDocumentInputAnswer {
	[key: string]: string;
}
export interface FieldHint {
	name: string;
	translations: Translation;
	link?: string;
}
