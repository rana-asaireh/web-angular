import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { InputBuilderService } from '@shared/components/input-builder/input-builder.service';
import { ActivatedRoute, Router } from '@angular/router';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { TranslateService } from '@ngx-translate/core';
import { ToastService } from '@shared/services/toast/toast.service';
import { REDIRECT_AFTER_TIME } from '@shared/constants/general';
import { ExtraFieldsServiceInterface } from '@v2/extra-fields-v2/services/extra-fields-interface.service';
import { ExtraField } from '@shared/models/extra-field.model';
import { EXTRA_FIELD_GROUP } from '@shared/constants/extra-fields';
import { SystemLanguage } from '@shared/models/system-languages.model';
import { DictionaryLanguagesService } from '@modules/technical-settings/system-languages/dictionary-languages.service';

@Component({
	selector: 'hyr-extra-field-submission-form',
	templateUrl: './extra-field-submission-form.component.html',
	styleUrls: ['./extra-field-submission-form.component.scss'],
})
export class ExtraFieldSubmissionFormComponent implements OnInit {
	@Input() showExtraInputs!: boolean;
	@Input() extraFieldsService!: ExtraFieldsServiceInterface;
	@Input() translationPrefix!: string;
	@Input() showTranslatedLabels = false;
	removeControllerOnDestroy = false;
	formGroup: FormGroup = new FormGroup({});
	isImportable: DynamicInput = {
		key: 'is_importable',
		label: 'settings.extra_fields.is_importable',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: true,
		config: {
			hideTopLabel: true,
			isSwitch: true,
			switchSize: 'sm',
		},
	};
	isExportable: DynamicInput = {
		key: 'is_exportable',
		label: 'settings.extra_fields.is_exportable',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: true,
		config: {
			hideTopLabel: true,
			isSwitch: true,
			switchSize: 'sm',
		},
	};
	isVisibleForJobSeeker: DynamicInput = {
		key: 'visible_to_jobseeker',
		label: 'settings.extra_fields.visible_to_jobseeker',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		value: true,
		config: {
			hideTopLabel: true,
			isSwitch: true,
			switchSize: 'sm',
		},
	};
	extraFieldItemId = '';
	isSubmiting = false;
	extraField?: ExtraField;
	isLoading = true;
	group?: string;
	defaultLanguage = '';

	constructor(
		public activeModal: NgbActiveModal,
		private inputBuilderService: InputBuilderService,
		private route: ActivatedRoute,
		private translateService: TranslateService,
		private toastService: ToastService,
		private router: Router,
		private dictionaryLanguagesService: DictionaryLanguagesService,
	) {}

	ngOnInit(): void {
		this.route.paramMap.subscribe(params => {
			this.extraFieldItemId = params.get('id') as string;
			this.group = params.get('group') as string;
			this.removeControllerOnDestroy = this.group === EXTRA_FIELD_GROUP.INTERVIEW_FORM;
			this.extraFieldItemId ? this.getExtraFieldItem() : (this.isLoading = false);
		});
		this.getSystemDefaultLanguage();
	}

	getExtraFieldItem(): void {
		this.extraFieldsService.getItem(this.extraFieldItemId, this.group).subscribe(
			extraField => {
				this.extraField = extraField;
				this.isLoading = false;
			},
			() => {
				this.isLoading = false;
			},
		);
	}

	getSystemDefaultLanguage(): void {
		this.dictionaryLanguagesService.getDictionaryDefaultLanguage().subscribe((lang: SystemLanguage) => {
			this.defaultLanguage = lang.abbreviation.toLowerCase();
		});
	}

	generateJobExtraFieldPayload(): ExtraField {
		const inputBuilderData = this.inputBuilderService.formatPayLoad(
			this.formGroup,
			this.extraField,
			this.showTranslatedLabels,
			this.removeControllerOnDestroy,
		);
		if (!this.showExtraInputs) {
			return inputBuilderData;
		}
		const formValues = this.formGroup.value;
		return {
			...inputBuilderData,
			is_exportable: !!formValues.is_exportable,
			is_importable: !!formValues.is_importable,
			visible_to_jobseeker: !!formValues.visible_to_jobseeker,
		};
	}

	submitInput(): void {
		this.formGroup.markAllAsTouched();
		if (!this.formGroup.valid) {
			return;
		}
		this.isSubmiting = true;
		const formData: ExtraField = this.generateJobExtraFieldPayload();
		const formDataWithLabel = {
			...formData,
			label: formData.translations?.[this.defaultLanguage.toUpperCase()]?.label || '',
		};
		if (this.extraFieldItemId) {
			this.updateExtraField(formDataWithLabel);
		} else {
			this.createExtraField(formDataWithLabel);
		}
	}

	createExtraField(formData: ExtraField): void {
		this.extraFieldsService.create(formData, this.group).subscribe(
			() => {
				this.onActionSuccess({
					message: 'settings.extra_fields.extra_field_added_successfully',
				});
			},
			() => {
				this.isSubmiting = false;
			},
		);
	}

	updateExtraField(formData: ExtraField): void {
		this.extraFieldsService.update(formData, this.extraFieldItemId, this.group).subscribe(
			() => {
				this.onActionSuccess({ message: 'settings.extra_fields.extra_field_updated_successfully' });
			},
			() => {
				this.isSubmiting = false;
			},
		);
	}

	onActionSuccess({ message }: { message: string; value?: string }): void {
		this.toastService.show(this.translateService.instant(message), {
			classname: 'bg-success text-light',
		});
		setTimeout(() => {
			this.router.navigate(['/admin/' + (this.group ? 'extra-fields/' + this.group : 'job-extra-fields')]);
		}, REDIRECT_AFTER_TIME);
	}
}
