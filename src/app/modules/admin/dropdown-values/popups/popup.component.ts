import { ChangeDetectorRef, Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { FileUpload } from '@shared/components/form-inputs/components/file-upload/file-upload';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { FormInputConfig, InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { DynamicInput, Validations } from '@shared/models/dynamic-input.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { DictionaryService } from '../../dictionary/services/dictionary.service';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { IMAGE_EXTENSIONS } from '@shared/constants/inputs';

@Component({
	selector: 'hyr-create-popup',
	templateUrl: './popup.component.html',
	styleUrls: ['./popup.component.scss'],
})
export class CreatePopupComponent implements OnInit {
	modal: NgbActiveModal;
	@Input() header = '';
	@Input() inputs: {
		inputName: string;
		inputValue: string;
		fields?: any;
		validations?: Validations;
		config: FormInputConfig<unknown>['config'];
	}[] = [];
	@Input() extraFields?: DynamicInput[];

	inputNames: string[] = [];
	form: FormGroup = new FormGroup({});
	showFromToErrorMsg = false;
	showFromToErrorMsglabel = '';
	showMinMaxErrorMsg = false;
	uploadInProgress = false;
	name: InputBase<string> = new TextBox({
		key: 'name',
		type: 'text',
		label: 'settings.dropdown_values.name',
		validation: { required: true },
		config: {
			classes: 'w-100',
		},
	});
	experienceTo: InputBase<string> = new TextBox({
		key: 'experienceTo',
		type: 'number',
		label: 'settings.dropdown_values.experience_to',
		validation: { required: true, min: 0 },
		config: {
			classes: 'w-100',
		},
	});
	experienceFrom: InputBase<string> = new TextBox({
		key: 'experienceFrom',
		type: 'number',
		label: 'settings.dropdown_values.experience_from',
		validation: { required: true, min: 0 },
		config: {
			classes: 'w-100',
		},
	});
	min: InputBase<string> = new TextBox({
		key: 'min',
		type: 'number',
		label: 'others.min',
		validation: { required: true, min: 0, max: 100 },
		config: {
			classes: 'w-100',
		},
	});
	max: InputBase<string> = new TextBox({
		key: 'max',
		type: 'number',
		label: 'others.max',
		validation: { required: true, min: 0, max: 100 },
		config: {
			classes: 'w-100',
		},
	});

	icon: InputBase<string> = new FileUpload({
		key: 'icon',
		label: 'settings.dropdown_values.icon',
		validation: { required: true },
		config: {
			accept: 'image/*',
			extensions: IMAGE_EXTENSIONS,
			showPreviewContainer: true,
		},
	});
	uploadedLogo: any;
	translationInputs: InputBase[] = [];
	translationInputSchema: InputBase<string> = new TextBox({
		key: '',
		type: 'text',
		label: '',
		validation: { required: true },
		config: {
			classes: 'w-100',
		},
	});
	constructor(
		public activeModal: NgbActiveModal,
		private inputsGeneratorService: InputsGeneratorService,
		private toast: ToastService,
		private translate: TranslateService,
		private dictonaryService: DictionaryService,
		private ref: ChangeDetectorRef,
	) {
		this.modal = activeModal;
	}

	ngOnInit(): void {
		this.dictonaryService.getAllLanguages().subscribe();
		this.inputNames = this.inputs.map(input => input.inputName);
		const inputsArray: InputBase<any>[] = [];
		this.inputs.forEach(input => {
			switch (input.inputName) {
				case 'name':
					this.name.value = input.inputValue;
					inputsArray.push(this.name);
					break;
				case 'experienceFrom':
					this.experienceFrom.value = input.inputValue;
					inputsArray.push(this.experienceFrom);
					break;
				case 'experienceTo':
					this.experienceTo.value = input.inputValue;
					inputsArray.push(this.experienceTo);
					break;
				case 'icon':
					this.icon.value = input.inputValue;
					inputsArray.push(this.icon);
					break;
				case 'translations':
					this.translationInputs = input.fields.map((field: any) => {
						return {
							...this.translationInputSchema,
							key: field.inputName,
							label: field.inputName,
							value: field.inputValue,
							validation: {
								...this.translationInputSchema.validation,
								...(input.validations || {}),
							},
							config: {
								...this.translationInputSchema.config,
								...(input.config || {}),
							},
						};
					});
					break;
				case 'min':
					this.min.value = input.inputValue;
					inputsArray.push(this.min);
					break;
				case 'max':
					this.max.value = input.inputValue;
					inputsArray.push(this.max);
					break;
				default:
					break;
			}
		});
		this.form = this.inputsGeneratorService.generateFormGroup(inputsArray);
		this.form.addControl('translations', this.inputsGeneratorService.generateFormGroup(this.translationInputs));
		const extraValue = {};
		this.extraFields?.forEach((field: DynamicInput) => {
			extraValue[field.key] = field.value;
			field.answer = [field.value];
		});
		this.ref.detectChanges();
		this.form.patchValue(extraValue);
	}

	get translationsFormGroup(): FormGroup {
		return this.form.get('translations') as FormGroup;
	}

	onSubmit(): void {
		this.closeModal();
	}

	closeModal(): void {
		this.form.markAllAsTouched();
		if (this.uploadInProgress) {
			this.toast.show(this.translate.instant('settings.upload_not_done'), {
				classname: 'bg-danger text-light',
				delay: TOAST_DEFAULT_DELAY,
			});
			return;
		}
		this.showFromToErrorMsg =
			Number(this.form.get(this.experienceFrom.key)?.value) >=
			Number(this.form.get(this.experienceTo.key)?.value);
		this.showMinMaxErrorMsg =
			Number(this.form.get(this.min.key)?.value) >= Number(this.form.get(this.max.key)?.value);
		if (this.showFromToErrorMsg) {
			this.showFromToErrorMsglabel = this.translate.instant(
				'settings.dropdown_values.from_value_must_be_less_than_to_value',
				{
					from_value: this.translate.instant('settings.dropdown_values.experience_from'),
					to_value: this.translate.instant('settings.dropdown_values.experience_to'),
				},
			);
		}
		if (this.showFromToErrorMsg || this.showMinMaxErrorMsg) {
			return;
		}
		setTimeout(() => {
			if (!this.form.invalid) {
				this.modal.close(this.form.value);
			}
		}, 0);
	}

	fileUpdated(): void {
		this.uploadInProgress = false;
	}

	fileRemoved(): void {
		this.uploadInProgress = false;
	}

	uploadStarted(): void {
		this.uploadInProgress = true;
	}
}
