import {
	Component,
	EventEmitter,
	Input,
	OnInit,
	Output,
	KeyValueDiffer,
	KeyValueDiffers,
	OnChanges,
	ElementRef,
	ViewChild,
	AfterViewInit,
} from '@angular/core';
import { AbstractControl, FormGroup } from '@angular/forms';
import { NgbTypeaheadSelectItemEvent } from '@ng-bootstrap/ng-bootstrap';
import { CONTROLLER_TYPES } from '@shared/constants/inputs';
import { Observable, OperatorFunction } from 'rxjs';
import { map } from 'rxjs/operators';
import { InputBase } from '../../input-base';
import { WILD_REGEX } from '@shared/constants/general';
import { formInputSize } from '@shared/models/form-input.model';
import { DynamicInputPainterService } from '@shared/components/input-builder/dynamic-input-painter/dynamic-input-painter.service';
import { convertPatternStringToRegExp } from '@shared/utilities/regular-expression';
import { SliderRangeService } from '@shared/components/slider-range/slider-range.service';
import { stripHtmlTags } from '@shared/utilities/string';
@Component({
	selector: 'hyr-text-box',
	templateUrl: './text-box.component.html',
	styleUrls: ['./text-box.component.scss'],
})
export class TextBoxComponent implements OnInit, AfterViewInit, OnChanges {
	@Input() input: InputBase<string>;
	@Input() form: FormGroup = new FormGroup({});
	@Input() keyReference?: number;
	@Input() size: formInputSize = 'md';
	@Output() inputUpdated = new EventEmitter<any>();
	@Output() inputChange = new EventEmitter<any>();
	@Output() inputBlur = new EventEmitter();
	@Output() inputKeypress = new EventEmitter<any>();
	@Input() controlName: any;
	@Input() fGroupName = '';
	@ViewChild('inputElement') private inputElement: ElementRef | undefined;
	minErrorMsg = false;
	maxErrorMsg = false;
	CONTROLLER_TYPES = CONTROLLER_TYPES;
	layoutDirection = 'ltr';
	isPasswordVisible = false;
	patternRegexOnKyePress?: RegExp;

	// to detect changes in min and max properties inside this.input.validation
	private validationDiffer: KeyValueDiffer<string, number> | undefined;

	constructor(
		private differs: KeyValueDiffers,
		private dynamicInputPainterService: DynamicInputPainterService,
		private sliderRangeService: SliderRangeService,
	) {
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

	validateMin(): void {
		if (
			this.input?.validation?.min &&
			this.form.controls[this.input.key]?.value &&
			Number(this.form.controls[this.input.key]?.value) < Number(this.input?.validation?.min)
		) {
			this.form.controls[this.input.key].setErrors({ minError: true });
			this.minErrorMsg = true;
		}
	}

	validateMax(): void {
		if (
			this.input?.validation?.max &&
			this.form.controls[this.input.key]?.value &&
			Number(this.form.controls[this.input.key]?.value) > Number(this.input?.validation?.max)
		) {
			this.form.controls[this.input.key].setErrors({ maxError: true });
			this.maxErrorMsg = true;
		}
	}

	/**
	 * this function used to prevent adding multiple dot and prevent at the beginning
	 * @param event used to get previous value and prevent rise the failed key.
	 * @param key used to identify what the key is pressed
	 */
	validateDot(event: any, key: number): void {
		if (key === 110 || key === 190) {
			if (event.target.value.indexOf('.') > -1 || event.target.value === '') {
				event.returnValue = false;
				if (event.preventDefault) {
					event.preventDefault();
				}
			} else {
				event.returnValue = true;
			}
		}
	}
	/**
	 * This function used to allow the numbers and dots keys to be rise if the input type is number.
	 * We used keys way because its only way to prevent not number keys to be rise in this method.
	 * Also we can not use regex or isNaN functions because the value pushed from event.target.value is the previous value.
	 * Also we can not use String.fromCharCode( key ), its return non number for full keyboard numbers
	 * keys from 48 to 57 represent numbers of small keyboard
	 * keys from 96 to 105 represent numbers of full keyboard
	 * key 8 is backspace
	 * keys 110 and 190 are dots
	 * keys ctrlkey and metakey are control key for windows and mac os
	 * keys 17, 65, 67, 86, 88, 90 are control, copy, cut, paste, undo, selectall
	 */
	keyDown = (event: KeyboardEvent) => {
		if (this.input?.type === 'number') {
			const key: number = event.keyCode || event.which;
			// Skip validation on tab key to handle moving focus between inputs.
			if (key === 9) {
				return;
			}

			if (
				(key >= 48 && key <= 57) ||
				(key >= 96 && key <= 105) ||
				key === 8 ||
				(!!!this.input?.validation?.isInteger && (key === 110 || key === 190)) ||
				((event.ctrlKey === true || event.metaKey) && [17, 65, 67, 86, 88, 90].indexOf(key) > -1)
			) {
				this.validateDot(event, key);
			} else {
				event.returnValue = false;
				if (event.preventDefault) {
					event.preventDefault();
				}
			}
		}
	};
	togglePasswordVisibility(): void {
		this.isPasswordVisible = !this.isPasswordVisible;
	}

	keypress(event: KeyboardEvent): void {
		if (this.patternRegexOnKyePress) {
			const inputElement = event.target as HTMLInputElement;
			const isValidPattern = this.isKeypressAllowed({ inputElement, key: event.key });
			if (!isValidPattern) {
				event.preventDefault();
				return;
			}
		}
		this.inputKeypress.emit(event);
	}

	isKeypressAllowed({ key, inputElement }: { key: string; inputElement: HTMLInputElement }): boolean {
		if (!this.patternRegexOnKyePress) {
			return true;
		}
		const newValue = this.sliderRangeService.getInputNewValue({
			inputElement,
			key,
		});

		return this.patternRegexOnKyePress.test(newValue);
	}

	keyup = () => {
		if (this.input?.type === 'number') {
			this.minErrorMsg = false;
			this.maxErrorMsg = false;
			this.validateMin();
			this.validateMax();
		}

		this.inputUpdated.emit({ input: this.input, control: this.form.controls[this.input.key] });
	};

	onChange(): void {
		if (this.input?.type === 'number') {
			this.minErrorMsg = false;
			this.maxErrorMsg = false;
			this.validateMin();
			this.validateMax();
		}
		this.inputChange.emit({ input: this.input, control: this.form.controls[this.input.key] });
	}

	ngOnInit(): void {
		this.layoutDirection = document?.dir;
		if (this.input.validation) {
			// to detect changes in min and max properties inside this.input.validation
			this.validationDiffer = this.differs.find(this.input.validation).create();
		}
		if (this.input?.config?.patternValidationOnKeyPress && this.input.config.pattern) {
			this.patternRegexOnKyePress = new RegExp(this.input.config.pattern);
		}
	}

	ngAfterViewInit(): void {
		if (this.input.config?.focus) {
			this.inputElement?.nativeElement.focus();
		}
	}

	ngOnChanges(): void {
		if (this.input?.validation && this.validationDiffer) {
			// detect changes in this.input.validation
			const changes = this.validationDiffer.diff(this.input.validation);
			if (changes) {
				this.validationChanged(changes);
			}
		}
		if (!this.input?.validation) {
			this.input.validation = {};
		}
		if (this.input.type !== CONTROLLER_TYPES.EMAIL) {
			Object.assign(this.input.validation, { pattern: this.input.validation?.pattern || WILD_REGEX });
		}
		if (this.input?.config?.isFilterField) {
			this.form.patchValue({ [this.input.key]: this.input.value });
		}
		this.validatePattern();
	}
	private validatePattern(): void {
		const pattern = this.input.validation?.pattern;
		const isPatternRegExp = pattern instanceof RegExp;
		if (pattern && !isPatternRegExp) {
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

	validationChanged(changes: any): void {
		if (this.input?.type === 'number') {
			if ((changes._records as Map<any, any>).get('min')) {
				// validate min if min changed
				this.minErrorMsg = false;
				this.validateMin();
			}
			if ((changes._records as Map<any, any>).get('max')) {
				// validate max if max changed
				this.maxErrorMsg = false;
				this.validateMax();
			}
		}
	}

	onBlur(): void {
		const control = this.form.controls[this.input.key];

		if (this.input.type !== 'password' && control) {
			this.dynamicInputPainterService.trimValue({
				form: this.form,
				inputKey: this.input.key,
			});

			if (
				typeof control.value === 'string' &&
				!this.input?.config?.pattern &&
				!this.input?.config?.acceptHtmlTags
			) {
				control.setValue(stripHtmlTags({ value: control.value }), { emitEvent: false });
			}
		}

		this.inputBlur.emit({
			input: this.input,
			control,
		});
	}

	// TODO: to be enhanced later
	// this function just returns an empty array when we don't need the autocomplete functionality
	typeAheadOperatorFunction: OperatorFunction<string, readonly string[]> = (text$: Observable<string>) => {
		return text$.pipe(map(() => []));
	};

	onFocus(): void {
		if (this.input.config?.typeAheadOperatorFunction && this.inputElement) {
			// fire an event to get a list of suggestions on focus
			this.inputElement.nativeElement.dispatchEvent(new Event('input'));
		}
	}

	onPaste(event: ClipboardEvent): void {
		if (this.patternRegexOnKyePress) {
			const pastedValue =
				event.clipboardData?.getData('text') || (window as any).clipboardData?.getData('Text') || '';
			const inputElement = event.target as HTMLInputElement;

			const isValidPattern = this.isKeypressAllowed({ inputElement, key: pastedValue });
			if (!isValidPattern) {
				event.preventDefault();
				return;
			}
		}
	}

	onItemSelected(event: NgbTypeaheadSelectItemEvent): void {
		// selectItem is emitted right before an item is selected so we need to set the value for the form control
		this.form.controls[this.input.key]?.setValue(event.item);
		this.onChange();
	}

	get field(): AbstractControl | null {
		return this.form.get(this.input.key);
	}
}
