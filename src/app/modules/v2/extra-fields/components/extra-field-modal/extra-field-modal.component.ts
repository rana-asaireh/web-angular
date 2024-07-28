import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { InputBuilderService } from '@shared/components/input-builder/input-builder.service';
import { INPUT_ACTION } from '@shared/constants/general';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { ExtraField } from '@shared/models/extra-field.model';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';

@Component({
	selector: 'hyr-extra-field-modal',
	templateUrl: './extra-field-modal.component.html',
	styleUrls: ['./extra-field-modal.component.scss'],
})
export class ExtraFieldModalComponent implements OnInit {
	@Input() inputData: ExtraField | undefined;
	@Input() showValidations = false;
	@Input() isInputRequired = true;
	@Input() action!: string;
	@Input() showExtraInputs!: boolean;
	formGroup: FormGroup = new FormGroup({});
	INPUT_ACTION = INPUT_ACTION;

	isExportable: DynamicInput = {
		key: 'is_exportable',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		label: 'settings.extra_fields.is_exportable',
		config: {
			hideTopLabel: true,
			isSwitch: true,
			switchSize: 'sm',
		},
	};
	isImportable: DynamicInput = {
		key: 'is_importable',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		label: 'settings.extra_fields.is_importable',
		config: {
			hideTopLabel: true,
			isSwitch: true,
			switchSize: 'sm',
		},
	};
	isVisibleForJobSeeker: DynamicInput = {
		key: 'visible_to_jobseeker',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		label: 'settings.extra_fields.visible_to_jobseeker',
		config: {
			hideTopLabel: true,
			isSwitch: true,
			switchSize: 'sm',
		},
	};

	modalSchema!: ModalWrapper;

	constructor(
		public activeModal: NgbActiveModal,
		private translateService: TranslateService,
		private inputBuilderService: InputBuilderService,
	) {}

	ngOnInit(): void {
		this.action = this.inputData ? INPUT_ACTION.UPDATE : INPUT_ACTION.CREATE;
		this.modalSchema = {
			title:
				this.action === this.INPUT_ACTION.CREATE
					? this.translateService.instant('settings.dropdown_values.create_new_dropdown_value', {
							dropdown_value: this.translateService.instant('settings.form_builder.input'),
					  })
					: 'settings.dropdown_values.update',
			type: 'submit',
			submitLabel: this.action === this.INPUT_ACTION.CREATE ? 'others.create' : 'others.update',
		};
		if (this.showExtraInputs) {
			this.isExportable = {
				...this.isExportable,
				value: this.inputData?.is_exportable,
			};
			this.isImportable = {
				...this.isImportable,
				value: this.inputData?.is_importable,
			};
			this.isVisibleForJobSeeker = {
				...this.isVisibleForJobSeeker,
				value: this.inputData?.visible_to_jobseeker,
			};
		}
	}

	submitInput(): void {
		this.formGroup.markAllAsTouched();
		if (!this.formGroup.valid) {
			return;
		}
		const formValues = this.formGroup.value;
		const formData: ExtraField = {
			...this.inputBuilderService.formatPayLoad(this.formGroup, this.inputData),
			is_exportable: !!formValues.is_exportable,
			is_importable: !!formValues.is_importable,
			visible_to_jobseeker: !!formValues.visible_to_jobseeker,
		};
		if (this.inputData) {
			formData._id = this.inputData._id;
		}
		this.activeModal.close({
			value: formData,
			action: this.action,
		});
	}
}
