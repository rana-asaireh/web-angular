import { ChangeDetectorRef, Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { InputBase } from '@shared/components/form-inputs/input-base';

import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { Radio } from '@shared/components/form-inputs/components/radio/radio';
import { FormGroup } from '@angular/forms';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { DynamicInput, Option } from '@shared/models/dynamic-input.model';
import { TextArea } from '@shared/components/form-inputs/components/textarea/textarea';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { FileUpload } from '@shared/components/form-inputs/components/file-upload/file-upload';
import { Datepicker } from '@shared/components/form-inputs/components/datepicker/datepicker';
import { PhoneInput } from '@shared/components/form-inputs/components/phone-input/phone-input';
import { generateDateObject } from '@shared/utilities/dates';
import { TimePicker } from '@shared/components/form-inputs/components/time-picker/time-picker';
import {
	CONTROLLER_TYPES,
	DROPDOWN_VALUES,
	DROPDOWN_VALUES_SECTION_TYPES,
	EXTENDED_INPUT_BUILDER_TYPES,
	INPUT_BUILDER_TYPES,
	TEXT_BOX_INPUT_TYPE,
	WILD_SLIDER,
} from '@shared/constants/inputs';
import { isNotNullable } from '@shared/utilities/object';
import { formInputSize } from '@shared/models/form-input.model';
import { WildSlider } from '@shared/components/form-inputs/components/wild-slider/wild-slider';
import { Counter } from '@shared/components/form-inputs/components/counter/counter';
import { Editor } from '@shared/components/editor/editor';

@Component({
	selector: 'hyr-dynamic-input-painter',
	templateUrl: './dynamic-input-painter.component.html',
	styleUrls: ['./dynamic-input-painter.component.scss'],
})
export class DynamicInputPainterComponent implements OnChanges {
	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() inputData: DynamicInput | undefined;
	@Input() index = 0;
	@Input() disabled = false;
	@Input() renderCountryWithCity = true;
	@Input() translationsPrefix = '';
	@Input() showComment = true;
	@Input() isApiCallDisabled = false;
	// this is used for loading cities and universities when a country is selected
	@Input() selectedCountry = '';
	@Input() keyReference: number | undefined;
	@Input() block = false;
	@Input() size: formInputSize = 'lg';
	@Output() dropDownCleared: EventEmitter<any> = new EventEmitter();
	@Output() dropDownChanged: EventEmitter<any> = new EventEmitter();
	@Output() dropdownValueAssignedOnLoad = new EventEmitter();
	@Output() checkboxUpdated: EventEmitter<any> = new EventEmitter();
	@Output() dateChanged: EventEmitter<any> = new EventEmitter();
	@Output() uploadStarted: EventEmitter<any> = new EventEmitter();
	@Output() uploadEnded: EventEmitter<any> = new EventEmitter();
	@Output() fileRemoved: EventEmitter<any> = new EventEmitter();
	@Output() uploadFailed: EventEmitter<void> = new EventEmitter();
	@Output() phoneChanged: EventEmitter<any> = new EventEmitter();
	@Output() sliderRangeChanged: EventEmitter<any> = new EventEmitter();
	@Output() textBoxChanged: EventEmitter<any> = new EventEmitter();
	@Output() textBoxInputChanged: EventEmitter<any> = new EventEmitter();
	@Output() textBoxInputKeypress: EventEmitter<any> = new EventEmitter();
	@Output() fileUpdated: EventEmitter<any> = new EventEmitter();
	// TODO:: to be removed "temporary solution for fix block tel # until convert all profile to dynamic"
	@Input() acceptMultiplePhoneControl = true;
	@Output() radioChanged: EventEmitter<any> = new EventEmitter();
	@Output() dropDownSearch: EventEmitter<any> = new EventEmitter();
	@Output() dropdownScrolledToEnd = new EventEmitter();
	@Output() valueChanged: EventEmitter<any> = new EventEmitter();
	@Output() inputIncremented: EventEmitter<any> = new EventEmitter();
	@Output() inputDecremented: EventEmitter<any> = new EventEmitter();
	inputSchema: InputBase<any> = {
		config: undefined,
		controlType: undefined,
		key: '',
		label: '',
		options: undefined,
		placeholder: undefined,
		subLabel: undefined,
		type: undefined,
		validation: undefined,
		value: undefined,
	};
	CONTROLLER_TYPES = CONTROLLER_TYPES;
	countrySchema: InputBase<any> | undefined;
	inputBuilderTypes = INPUT_BUILDER_TYPES;
	extendedInputBuilderTypes = EXTENDED_INPUT_BUILDER_TYPES;
	comment!: InputBase<string>;
	DROPDOWN_VALUES_SECTION_TYPES = DROPDOWN_VALUES_SECTION_TYPES;
	isCommentBoxShown = false;
	selectedWithCommentOptions: string[] = [];
	DROPDOWN_VALUES = DROPDOWN_VALUES;
	isCityOrUniversity = false;

	constructor(private inputsGenerator: InputsGeneratorService, private ref: ChangeDetectorRef) {}

	ngOnChanges(changes: SimpleChanges): void {
		if (this.inputData) {
			if (this.translationsPrefix) {
				this.inputData.config = {
					...this.inputData.config,
					translationsPrefix: this.translationsPrefix,
				};
			}
			this.comment = new TextArea({
				key: this.inputData.label + '_comment',
				label: '',
				value: '',
				placeholder: 'settings.form_builder.please_clarify_your_answer',
				validation: {
					required: true,
				},
				config: {
					hideTopLabel: true,
				},
			});
			if (
				this.inputData.comment &&
				this.inputData.options?.find((option: Option) => option.with_comment)?.with_comment
			) {
				this.addCommentControl();
				this.isCommentBoxShown = true;
			}
			this.isCityOrUniversity =
				this.inputData.dropdown_values_key === DROPDOWN_VALUES.CITIES ||
				this.inputData.dropdown_values_key === DROPDOWN_VALUES.UNIVERSITIES;
			this.generateInputSchema();
		}
		if (this.inputData?.config?.resetOnDisable && changes?.disabled?.currentValue) {
			this.resetFormControl();
		}
		if (changes?.disabled?.currentValue !== changes?.disabled?.previousValue) {
			this.keyReference = Math.random();
		}
	}

	resetFormControl(): void {
		this.formGroup?.controls?.[(this.inputData as DynamicInput).key]?.reset();
	}

	generateInputSchema(): void {
		switch (this.inputData?.type) {
			case this.inputBuilderTypes.TEXT_INPUT:
			case this.inputBuilderTypes.FREE_TEXT:
				const inputObject = {
					key: this.inputData.key || this.inputData.label,
					label: this.inputData.label,
					value:
						this.inputData.answer && !Array.isArray(this.inputData.answer)
							? this.inputData.answer
							: Array.isArray(this.inputData.answer)
							? this.inputData.answer[0]
							: '',
					placeholder: this.inputData.placeholder
						? this.inputData.placeholder
						: this.inputData.config?.translationsPrefix
						? 'enter'
						: 'others.enter_v2',
					config: {
						isDisabled: this.disabled,
						...this.inputData?.config,
					},
					type: this.inputData?.validations?.isFloat
						? TEXT_BOX_INPUT_TYPE.NUMBER
						: this.inputData?.validations?.isEmail
						? TEXT_BOX_INPUT_TYPE.EMAIL
						: this.inputData?.validations?.isPassword
						? TEXT_BOX_INPUT_TYPE.PASSWORD
						: TEXT_BOX_INPUT_TYPE.TEXT,
					validation: {
						...this.inputData?.validations,
						required: this.inputData?.validations?.exists,
						max: this.inputData?.validations?.max,
						min: this.inputData?.validations?.min,
					},
				};
				this.inputSchema =
					this.inputData?.type === this.inputBuilderTypes.TEXT_INPUT
						? new TextBox(inputObject)
						: new TextArea(inputObject);
				this.addSchemaControl();
				break;

			case this.inputBuilderTypes.SINGLE_CHOICES:
				this.inputSchema = new Radio({
					key: this.inputData.key || this.inputData.label,
					label: '',
					value:
						typeof this.inputData.answer !== 'undefined'
							? Array.isArray(this.inputData?.answer?.[0])
								? this.inputData?.answer[0]
								: this.inputData?.answer?.toString()
							: '',
					config: {
						isDisabled: this.disabled,
						mainRadioLabel: this.inputData.label,
						hideTopLabel: this.inputData?.config?.hideTopLabel,
						radioListClasses:
							this.inputData?.config?.vertical && !this.inputData?.config?.with_bar
								? 'flex-column'
								: 'flex-row',
						values: this.inputData.options?.map((inputOption: Option) => {
							return { value: inputOption.option, label: inputOption?.label || inputOption.option };
						}),
						...this.inputData?.config,
					},
					validation: {
						required: this.inputData?.validations?.exists,
					},
				});
				this.addSchemaControl();
				break;
			case this.inputBuilderTypes.MULTIPLE_CHOICES:
				this.inputSchema = new Checkbox({
					key: this.inputData.key || this.inputData.label,
					label: this.inputData.label,
					value: this.inputData.value ? this.inputData.value : false,
					config: {
						checkboxListClasses: this.inputData?.config?.vertical ? 'flex-column' : 'flex-row',
						isDisabled: this.disabled,
						checkedValues: this.inputData?.answer,
						values: this.inputData?.options?.map((option: any) => {
							const isShown = option?.schemaConfig?.isCheckBoxShown;
							return {
								key: option._id || option.option,
								value: option.option,
								label: option.label,
								secondary_label: option.count || option.secondary_label,
								isCheckBoxShown: isNotNullable(isShown) ? isShown : true,
							};
						}),
						...this.inputData?.config,
					},
					validation: {
						required: this.inputData?.validations?.exists,
					},
				});

				this.addSchemaControl(this.inputData?.options ? 'array' : 'control');
				if (this.inputData?.answer) {
					this.inputData?.answer?.forEach(optionAnswer => {
						const selectedOption = this.inputData?.options?.find(option => option.option === optionAnswer);
						if (selectedOption?.with_comment) {
							this.selectedWithCommentOptions.push(optionAnswer);
						}
					});
				}
				break;
			case this.inputBuilderTypes.DROPDOWN_VALUES:
				let answer =
					this.inputData.answer && Array.isArray(this.inputData?.answer)
						? this.inputData.answer?.[0]
						: this.inputData.answer;

				this.countrySchema = undefined;
				if (this.isCityOrUniversity) {
					if (answer && this.renderCountryWithCity) {
						const answerArr = answer.split(',');
						this.selectedCountry = answerArr[0];
						answer = answerArr[1];
					}
					if (this.renderCountryWithCity) {
						this.countrySchema = new Dropdown({
							key: 'countryForCityOrUniversity',
							label: 'talent_acquisition.country',
							placeholder: this.inputData.placeholder,
							value: this.selectedCountry,
							config: {
								isDisabled: this.disabled,
								isSearchable: true,
								appendToRelativeWrapper: this.inputData?.config?.appendToRelativeWrapper,
							},
							validation: {
								required: this.inputData?.validations?.exists,
							},
						});
					}
				}
				this.inputSchema = new Dropdown({
					key: this.inputData.key || this.inputData.label,
					label: this.inputData.label,
					placeholder: this.inputData.placeholder,
					value: this.inputData?.config?.multiple || this.inputData.multiple ? this.inputData.answer : answer,
					config: {
						multiple: this.inputData.multiple,
						isDisabled: this.disabled,
						isSearchable: true,
						...this.inputData?.config,
					},
					...(this.inputData?.schemaConfig && { schemaConfig: this.inputData.schemaConfig }),
					validation: {
						required: this.inputData?.validations?.exists,
					},
					...(this.inputData?.dropdown_values_options_exist && {
						options: this.inputData?.options?.map(
							(option1: { _id: string; option: string; searchKeywords?: string }, index) => {
								return {
									id: index,
									key: option1._id,
									value: option1.option,
									searchKeywords: option1.searchKeywords,
								};
							},
						),
					}),
				});
				// no need here to add the dropdown to from as the dropdown-values-renderer will add it
				break;
			case this.inputBuilderTypes.DROPDOWN_LIST:
				this.inputSchema = new Dropdown({
					key: this.inputData.key || this.inputData.label,
					label: this.inputData.label,
					placeholder: this.inputData.placeholder,
					value:
						this.inputData?.answer &&
						Array.isArray(this.inputData?.answer) &&
						!this.inputData?.config?.multiple &&
						!this.inputData.multiple
							? this.inputData?.answer?.[0]
							: this.inputData?.answer,
					config: {
						isDisabled: this.disabled,
						multiple: this.inputData.multiple,
						isSearchable: true,
						addTag: this.inputData.multiple && !this.inputData.config?.disableAddTag,
						customTagHint: this.inputData.multiple ? 'others.press_enter_to_add' : '',
						canClearAll: this.inputData.multiple ? false : true,
						...this.inputData?.config,
					},
					validation: {
						required: this.inputData?.validations?.exists,
					},
					options: this.inputData?.options?.map(
						(
							option1: {
								_id: string;
								option: string;
								count?: number;
								disabled?: boolean;
								secondary_label?: string | number;
								searchKeywords?: string;
							},
							index,
						) => {
							return {
								id: index,
								key: this.inputData?.config?.enum ? option1.option : option1._id,
								value: option1.option,
								secondary_label: option1.count || option1.secondary_label,
								searchKeywords: option1.searchKeywords,
								disabled: option1.disabled,
							};
						},
					),
				});
				this.addSchemaControl();
				break;
			case this.inputBuilderTypes.UPLOAD:
				this.inputSchema = new FileUpload({
					key: this.inputData.key || this.inputData.label,
					value:
						typeof this.inputData.answer !== 'undefined'
							? Array.isArray(this.inputData.answer?.[0])
								? this.inputData.answer[0]
								: this.inputData.answer?.toString()
							: '',
					label: this.inputData.label,
					config: {
						isDisabled: this.disabled,
						accept: this.inputData?.validations?.isIn?.length
							? this.inputData?.validations?.isIn.join(', ')
							: 'video/*, image/*, .pdf, .doc, .docx',
						extensions: this.inputsGenerator.generateFileExtensions({
							acceptTypes: this.inputData?.validations?.isIn,
						}),
						showPreviewContainer: true,
						...this.inputData?.config,
					},
					validation: {
						required: this.inputData?.validations?.exists,
					},
				});
				this.addSchemaControl();
				break;
			case this.inputBuilderTypes.DATE:
				this.inputSchema = new Datepicker({
					key: this.inputData.key || this.inputData.label,
					value: this.inputData.config?.multiple
						? ((this.inputData.answer as unknown) as string)
						: this.generateDateValue(this.inputData.answer),
					label: this.inputData.label,
					placeholder: this.inputData.placeholder
						? this.inputData.placeholder
						: this.inputData.config?.translationsPrefix
						? 'select'
						: 'others.select',
					config: {
						isDisabled: this.disabled,
						defaultEmpty: this.inputData.config?.defaultEmpty ? this.inputData.config.defaultEmpty : true,
						...this.inputData?.config,
					},
					validation: {
						...this.inputData?.validations,
						...(this.inputData?.validations?.minAge && { max: generateDateObject(new Date()) }),
						required: this.inputData?.validations?.exists,
					},
				});
				this.addSchemaControl();
				break;
			case this.inputBuilderTypes.PHONE:
				this.inputSchema = new PhoneInput({
					key: this.inputData.key || this.inputData.label,
					type: 'phone-input',
					label: this.inputData.label ? this.inputData.label : 'others.input.label.mobile',
					config: {
						acceptMultiplePhoneControl: this.acceptMultiplePhoneControl,
						...this.inputData?.config,
						isDisabled: this.disabled,
					},
					value: this.inputData.answer
						? Array.isArray(this.inputData.answer?.[0])
							? this.inputData.answer?.[0]
							: this.inputData.answer?.toString()
						: '',
					validation: { required: this.inputData?.validations?.exists },
				});
				this.addSchemaControl();
				break;
			case this.inputBuilderTypes.TIME_PICKER:
				this.inputSchema = new TimePicker({
					key: this.inputData.key || this.inputData.label,
					label: this.inputData.label,
					validation: {
						...this.inputData?.validations,
						required: this.inputData?.validations?.exists,
					},
					config: {
						isDisabled: this.disabled,
						setCurrentTimeAsValueForTimePicker: true,
						...this.inputData?.config,
					},
					value: this.inputData?.answer?.[0] || '',
				});
				this.addSchemaControl();
				break;
			case WILD_SLIDER:
				this.inputSchema = new WildSlider({
					key: this.inputData.key,
					label: this.inputData.label,
					value: this.inputData.answer?.[0] || '50',
				});
				this.addSchemaControl();
				break;
			case this.inputBuilderTypes.COUNTER:
				this.inputSchema = new Counter({
					key: this.inputData.key,
					label: this.inputData.label,
					value: Number(this.inputData?.answer?.[0]) || 0,
				});
				this.addSchemaControl();
				break;
			case CONTROLLER_TYPES.COLOR_PICKER:
				this.inputSchema = new TextBox({
					key: this.inputData.key,
					type: TEXT_BOX_INPUT_TYPE.COLOR,
					label: this.inputData.label,
					value: this.inputData.answer?.[0] || '',
					config: {
						hideTopLabel: true,
					},
				});
				this.addSchemaControl();
				break;
			case CONTROLLER_TYPES.EDITOR:
				this.inputSchema = new Editor({
					key: this.inputData.key,
					label: this.inputData.label,
					value: this.inputData.answer?.[0] || '',
					config: {
						...this.inputData.config,
					},
					validation: { ...this.inputData?.validations },
				});
				this.addSchemaControl();
				break;
		}
		this.ref.detectChanges();
	}

	addSchemaControl(type: string = 'control'): void {
		switch (type) {
			case 'control':
				this.formGroup.addControl(
					this.inputSchema.key,
					this.inputsGenerator.generateFormControl(this.inputSchema),
				);

				break;
			case 'array':
				this.formGroup.addControl(
					this.inputSchema.key,
					this.inputsGenerator.generateFormArray(this.inputSchema),
				);
				break;
		}
	}

	// when answer option selected we need to check if at least one option has with comment to show comment box
	optionSelected($event: any, inputData: DynamicInput): void {
		// get selected item data to get with comment value
		const item = inputData.options?.find((option: Option) => {
			return option.option === ($event.targetValue || $event.value);
		});

		if (item && inputData.type === INPUT_BUILDER_TYPES.SINGLE_CHOICES) {
			if (item.with_comment) {
				this.addCommentControl();
			} else {
				// remove comment
				this.formGroup.removeControl(this.inputData?.label + '_comment');
			}
			this.isCommentBoxShown = item.with_comment || false;
		} else if (item && inputData.type === INPUT_BUILDER_TYPES.MULTIPLE_CHOICES) {
			// check if already selected option
			const itemIndex = this.selectedWithCommentOptions.findIndex((option: string) => {
				return option === ($event.targetValue || $event.value);
			});

			if (itemIndex < 0 && item.with_comment) {
				this.selectedWithCommentOptions?.push(item.option);
			} else if (item.with_comment) {
				this.selectedWithCommentOptions?.splice(itemIndex, 1);
			}

			if (this.selectedWithCommentOptions?.length) {
				this.addCommentControl();
				this.isCommentBoxShown = true;
			} else {
				// remove comment
				this.formGroup.removeControl(this.inputData?.label + '_comment');
				this.isCommentBoxShown = false;
			}
		}
		// save the selection state
		if ($event.input.controlType === 'checkbox' && Array.isArray($event.control.value)) {
			inputData.value = [...$event.control.value];
			inputData.answer = [...$event.control.value];
		}
		this.checkboxUpdated.emit({ event: $event, input: inputData });
	}

	dateUpdated($event: any, inputData: DynamicInput): void {
		this.dateChanged.emit({ event: $event, input: inputData });
	}

	textBoxUpdated($event: any, inputData: DynamicInput): void {
		this.textBoxChanged.emit({ event: $event, input: inputData });
	}

	textBoxInputUpdated($event: any, inputData: DynamicInput): void {
		this.textBoxInputChanged.emit({ event: $event, input: inputData });
	}

	textBoxKeypress($event: any, inputData: DynamicInput): void {
		this.textBoxInputKeypress.emit({ event: $event, input: inputData });
	}

	phoneUpdated($event: any, inputData: DynamicInput): void {
		this.phoneChanged.emit({ event: $event, input: inputData });
	}

	sliderRangeUpdated($event: any, inputData: DynamicInput): void {
		this.sliderRangeChanged.emit({ event: $event, input: inputData });
	}

	dropDownUpdated($event: any, inputData: DynamicInput): void {
		const item = inputData.options?.find((option: Option) => {
			return (
				option.option === $event.value || // matches on "1st"
				option._id === $event.key || // matches on db _id
				option._id === $event.id // matches if dropdown passed numeric id
			);
		});

		if (item?.with_comment) {
			this.addCommentControl();
		} else {
			this.formGroup.removeControl(this.inputData?.label + '_comment');
		}
		this.isCommentBoxShown = item?.with_comment || false;
		this.dropDownChanged.emit({ event: $event, input: inputData });
	}

	dropdownValueAssignedOnLoadUpdated($event: any, inputData: DynamicInput): void {
		this.dropdownValueAssignedOnLoad.emit({ event: $event, input: inputData });
	}

	dropDownItemCleared($event: any, inputData: DynamicInput): void {
		const labelInput = this.inputData?.label;
		const commentControlName = labelInput ? `${labelInput}_comment` : null;
		if (commentControlName && this.formGroup.controls[commentControlName]) {
			this.formGroup.removeControl(commentControlName);
			this.isCommentBoxShown = false;
		}
		this.dropDownCleared.emit({ event: $event, input: inputData });
	}

	addCommentControl(): void {
		if (this.inputData) {
			this.comment.value = this.inputData.comment;
			if (this.comment.config) {
				this.comment.config.isDisabled = this.disabled;
			}
			this.formGroup.addControl(
				this.inputData.label + '_comment',
				this.inputsGenerator.generateFormControl(this.comment),
			);
		}
	}

	countryChanged(event: any): void {
		this.selectedCountry = event.id;
	}

	countryCleared(): void {
		this.selectedCountry = '';
	}

	dropDownItemChanged(
		event: { id: string; input: Dropdown; inputData: DynamicInput },
		inputData: DynamicInput,
	): void {
		this.dropDownChanged.emit({ event, input: inputData });
	}

	generateDateValue(value: any): any {
		let dateValue = '';
		if (value) {
			if (Array.isArray(value)) {
				dateValue = value?.[0];
			} else {
				dateValue = value;
			}

			if (typeof dateValue !== 'object' && dateValue) {
				dateValue = generateDateObject(dateValue);
			}
		}
		return dateValue;
	}

	fileInputupdated(event: any): void {
		this.uploadEnded.emit();
		this.fileUpdated.emit(event);
	}

	counterInputIncremented(): void {
		this.inputIncremented.emit();
	}

	counterInputDecremented(): void {
		this.inputDecremented.emit();
	}
}
