import { Component, EventEmitter, Input, Output, OnDestroy, OnInit, OnChanges } from '@angular/core';
import { InputBase } from './input-base';
import { AbstractControl, FormGroup } from '@angular/forms';
import { CONTROLLER_TYPES } from '@shared/constants/inputs';
import { formInputSize } from '@shared/models/form-input.model';
import { isNotNullable } from '@shared/utilities/object';
import { MAX_INPUT_CHARACTERS_LIMIT } from '@shared/constants/inputs';
import { convertPatternStringToRegExp } from '@shared/utilities/regular-expression';

@Component({
	selector: 'hyr-form-input',
	templateUrl: './form-input.component.html',
	styleUrls: ['./form-input.component.scss'],
})
export class FormInputComponent implements OnDestroy, OnInit, OnChanges {
	@Input() input: InputBase<any>;
	@Input() form: FormGroup = new FormGroup({});
	@Input() datepickerDisabled = false;
	@Input() block = false;
	@Input() isLoading = false;
	@Input() keyReference?: number;
	@Output() textBoxUpdated = new EventEmitter<any>();
	@Output() textBoxChange = new EventEmitter<any>();
	@Output() textBoxBlur = new EventEmitter<any>();
	@Output() inputKeypress = new EventEmitter<any>();
	@Output() checkboxUpdated = new EventEmitter<any>();
	@Output() radioUpdated = new EventEmitter<any>();
	@Output() dateUpdated = new EventEmitter<any>();
	@Output() dropdownChanged = new EventEmitter<any>();
	@Output() dropdownOpened = new EventEmitter<any>();
	@Output() dropdownCleared = new EventEmitter<any>();
	@Output() dropdownRemove = new EventEmitter<any>();
	@Output() dropdownValueAssignedOnLoad = new EventEmitter<any>();
	@Output() addTag = new EventEmitter<any>();
	@Output() dropDownSearch = new EventEmitter<any>();
	@Output() dropdownScrolledToEnd = new EventEmitter();
	@Output() dropdownScrolled = new EventEmitter<any>();
	@Output() increment = new EventEmitter<any>();
	@Output() decrement = new EventEmitter<any>();
	@Output() fileUpdated = new EventEmitter<any>();
	@Output() uploadStarted = new EventEmitter<any>();
	@Output() uploadFailed = new EventEmitter<void>();
	@Output() phoneInputUpdate = new EventEmitter<any>();
	@Output() phoneInputChange = new EventEmitter<any>();
	@Output() fileRemoved = new EventEmitter<any>();
	@Output() datepickerUpdated = new EventEmitter<any>();
	@Output() timePickerUpdated = new EventEmitter<any>();
	@Output() textAreaUpdated = new EventEmitter<any>();
	@Output() DateSchemaCreated = new EventEmitter();
	@Output() valueChanged = new EventEmitter<any>();
	@Input() controlName: any;
	@Input() fGroupName = '';
	@Input() size: formInputSize = 'lg';
	CONTROLLER_TYPES = CONTROLLER_TYPES;
	document = document;
	MAX_INPUT_CHARACTERS_LIMIT = MAX_INPUT_CHARACTERS_LIMIT;
	labelTranslationVariables: { [key: string]: string | number } = {};
	// for tags dropdown menu
	@Input() tagsList: any[] = [];
	validator: any;
	constructor() {
		this.input = {
			value: '',
			controlType: '',
			key: '',
			label: '',
			placeholder: '',
			validation: {},
			type: '',
			options: [],
			config: {},
		};
	}

	ngOnChanges(): void {
		if (this.input.validation?.pattern) {
			this.updateInputValidationPattern();
		}
	}

	ngOnInit(): void {
		this.initializeLabelTranslationVariables();
		if (this.input.validation?.pattern) {
			this.updateInputValidationPattern();
		}
	}
	updateInputValidationPattern(): void {
		const pattern = this.input.validation?.pattern;
		this.input.validation = {
			...this.input.validation,
			pattern: convertPatternStringToRegExp({ pattern }),
		};
	}
	// to get input label specially radio input
	getInputLabel(): string {
		return this.input.controlType === CONTROLLER_TYPES.RADIO
			? isNotNullable(this.input.label)
				? this.input?.label
				: this.input?.config?.mainRadioLabel
			: this.input?.label;
	}

	initializeLabelTranslationVariables() {
		this.labelTranslationVariables = this.input?.config?.labelTranslationVariables || {};
	}

	isFormValid(): boolean {
		if (this.input.key) {
			return this.form.controls[this.input.key].valid;
		}
		return false;
	}

	textBoxInputUpdated(event: any): void {
		this.textBoxUpdated.emit(event);
	}

	textBoxInputChange(event: any): void {
		this.textBoxChange.emit(event);
	}

	textBoxInputBlur(event: any): void {
		this.textBoxBlur.emit(event);
	}

	checkboxInputUpdated(event: any): void {
		this.checkboxUpdated.emit(event);
	}

	radioInputUpdated(event: any): void {
		this.radioUpdated.emit(event);
	}

	dateInputUpdated(event: any): void {
		this.dateUpdated.emit(event);
	}

	textAreaInputUpdated(event: any): void {
		this.textAreaUpdated.emit(event);
	}

	counterInputIncremented(): void {
		this.increment.emit();
	}

	counterInputDecremented(): void {
		this.decrement.emit();
	}

	fileInputUpdated(event: any): void {
		this.fileUpdated.emit(event);
	}

	fileInputUploadStarted(event: any): void {
		this.uploadStarted.emit(event);
	}

	phoneInputUpdated(event: any): void {
		this.phoneInputUpdate.emit(event);
	}

	phoneInputChanged(event: any): void {
		this.phoneInputChange.emit(event);
	}

	onSearchDropDown(event: any): void {
		this.dropDownSearch.emit(event);
	}

	datepickerInputUpdated(event: any): void {
		this.datepickerUpdated.emit(event);
	}

	timePickerInputUpdated(event: any): void {
		this.timePickerUpdated.emit(event);
	}

	dropdownScrolledToEndUpdated(event: any): void {
		this.dropdownScrolledToEnd.emit(event);
	}

	checkForShouldMatchCase(): boolean {
		const shouldMatchCaseError = !!(
			(this.form.dirty || this.form.touched) &&
			this.input.validation?.shouldMatch &&
			this.form?.controls[this.controlName ? this.controlName : this.input.key].value &&
			this.form?.controls[this.controlName ? this.controlName : this.input.key].value !==
				this.form?.controls[this.input.validation?.shouldMatch]?.value
		);
		if (this.input.validation?.shouldMatch) {
			if (shouldMatchCaseError) {
				this.form.controls[this.input.key].setErrors({
					...(this.form.controls[this.input.key].errors || {}),
					shouldMatchError: shouldMatchCaseError,
				});
			} else {
				this.form.controls[this.input.key].setErrors(null);
				this.form.controls[this.input.key].updateValueAndValidity();
			}
		}
		return shouldMatchCaseError;
	}

	get field(): AbstractControl | null {
		return this.form.get(this.input.key);
	}

	removeController(): void {
		this.form.removeControl(this.input.key);
	}

	ngOnDestroy(): void {
		if (this.input?.config?.removeControllerOnDestroy) {
			this.removeController();
		}
	}
}
