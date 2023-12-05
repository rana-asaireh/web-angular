import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { JobPostField } from '@shared/models/job-post.model';
import { InputBuilderService } from '@shared/components/input-builder/input-builder.service';
import { scrollToFirstInvalidControl } from '@shared/utilities/scroll-to';
import { JobExtraFieldItem } from '@shared/models/job-extra_fields.model';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { INPUT_ACTION } from '@shared/constants/general';
import { TranslateService } from '@ngx-translate/core';

@Component({
	selector: 'hyr-job-extra-input-field-modal',
	templateUrl: './job-extra-input-field-modal.component.html',
	styleUrls: ['./job-extra-input-field-modal.component.scss'],
})
export class JobExtraInputFieldModalComponent implements OnInit {
	@Input() inputData: JobExtraFieldItem | undefined;
	@Input() showValidations = false;
	@Input() isInputRequired = true;
	@Input() action!: string;
	@Output() formSubmitted = new EventEmitter<any>();
	formGroup: FormGroup = new FormGroup({});
	INPUT_ACTION = INPUT_ACTION;

	isExportable: InputBase<string | boolean> = new Checkbox({
		key: 'is_exportable',
		label: 'settings.extra_fields.is_exportable',
		config: {
			hideTopLabel: true,
			isSwitch: true,
			switchSize: 'sm',
		},
	});
	isImportable: InputBase<string | boolean> = new Checkbox({
		key: 'is_importable',
		label: 'settings.extra_fields.is_importable',
		config: {
			hideTopLabel: true,
			isSwitch: true,
			switchSize: 'sm',
		},
	});
	isVisibleForJobSeeker: InputBase<string | boolean> = new Checkbox({
		key: 'visible_to_jobseeker',
		label: 'settings.extra_fields.visible_to_jobseeker',
		config: {
			hideTopLabel: true,
			isSwitch: true,
			switchSize: 'sm',
		},
	});
	modalSchema!: ModalWrapper;

	constructor(
		public activeModal: NgbActiveModal,
		private inputBuilderService: InputBuilderService,
		private inputsGenerator: InputsGeneratorService,
		private translateService: TranslateService,
	) {}

	ngOnInit(): void {
		this.action = this.inputData ? this.INPUT_ACTION.UPDATE : INPUT_ACTION.CREATE;
		this.isExportable.value = this.inputData?.is_exportable || false;
		this.isImportable.value = this.inputData?.is_importable || false;
		this.isVisibleForJobSeeker.value = this.inputData?.visible_to_jobseeker || false;
		this.formGroup.addControl('is_exportable', this.inputsGenerator.generateFormControl(this.isExportable));
		this.formGroup.addControl('is_importable', this.inputsGenerator.generateFormControl(this.isImportable));
		this.formGroup.addControl(
			'visible_to_jobseeker',
			this.inputsGenerator.generateFormControl(this.isVisibleForJobSeeker),
		);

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
	}

	checkboxUpdated(event: any, field: JobPostField): void {
		if (field?.key === 'isExportable') {
			this.isExportable.value = event.control.value;
		}
		if (field?.key === 'isImportable') {
			this.isImportable.value = event.control.value;
		}
		if (field?.key === 'isVisibleForJobSeeker') {
			this.isVisibleForJobSeeker.value = event.control.value;
		}
	}

	submitInput(): void {
		this.formGroup.markAllAsTouched();
		const formValues = this.formGroup.value;
		const formData: JobExtraFieldItem = {
			...this.inputBuilderService.formatPayLoad(this.formGroup, this.inputData),
			...(formValues?.is_exportable && { is_exportable: formValues.is_exportable }),
			...(formValues?.is_importable && { is_importable: formValues.is_importable }),
			...(formValues?.visible_to_jobseeker && { visible_to_jobseeker: formValues.visible_to_jobseeker }),
		};
		if (this.inputData) {
			formData._id = this.inputData._id;
		}
		scrollToFirstInvalidControl();
		if (this.formGroup.valid) {
			this.activeModal.close({
				value: formData,
				action: this.action,
			});
		}
	}
}
