import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { JobPostField } from '@shared/models/job-post.model';
import { InputBuilderService } from '@shared/components/input-builder/input-builder.service';
import { scrollToFirstInvalidControl } from '@shared/utilities/scroll-to';
import { JobExtraFieldInput } from '@shared/models/job-extra_fields.model';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';

@Component({
	selector: 'hyr-job-extra-input-field-modal',
	templateUrl: './job-extra-input-field-modal.component.html',
	styleUrls: ['./job-extra-input-field-modal.component.scss'],
})
export class JobExtraInputFieldModalComponent implements OnInit {
	@Input() inputData: JobExtraFieldInput | undefined;
	@Input() showValidations = false;
	@Input() isInputRequired = true;
	@Input() action = 'create';
	@Output() formSubmitted = new EventEmitter<any>();
	formGroup: FormGroup = new FormGroup({});
	availableInputTypes = [
		INPUT_BUILDER_TYPES.TEXT_INPUT,
		INPUT_BUILDER_TYPES.SINGLE_CHOICES,
		INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		INPUT_BUILDER_TYPES.UPLOAD,
		INPUT_BUILDER_TYPES.PHONE,
		INPUT_BUILDER_TYPES.FREE_TEXT,
		INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
		INPUT_BUILDER_TYPES.DATE,
		INPUT_BUILDER_TYPES.TIME_PICKER,
	];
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
	INPUT_ACTION: any = { CREATE: 'create', UPDATE: 'update' };

	constructor(
		public activeModal: NgbActiveModal,
		private inputBuilderService: InputBuilderService,
		private inputsGenerator: InputsGeneratorService,
	) {}

	ngOnInit(): void {
		this.isExportable.value = this.inputData?.is_exportable || false;
		this.isImportable.value = this.inputData?.is_importable || false;
		this.isVisibleForJobSeeker.value = this.inputData?.visible_to_jobseeker || false;
		this.formGroup.addControl('is_exportable', this.inputsGenerator.generateFormControl(this.isExportable));
		this.formGroup.addControl('is_importable', this.inputsGenerator.generateFormControl(this.isImportable));
		this.formGroup.addControl(
			'visible_to_jobseeker',
			this.inputsGenerator.generateFormControl(this.isVisibleForJobSeeker),
		);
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
		const formData: JobExtraFieldInput = {
			...this.inputBuilderService.formatPayLoad(this.formGroup),
			...(formValues?.is_exportable && { is_exportable: formValues.is_exportable }),
			...(formValues?.is_importable && { is_importable: formValues.is_importable }),
			...(formValues?.visible_to_jobseeker && { visible_to_jobseeker: formValues.visible_to_jobseeker }),
		};
		scrollToFirstInvalidControl();
		if (this.formGroup.valid) {
			this.activeModal.close({
				value: formData,
				action: this.action,
			});
		}
	}
}
