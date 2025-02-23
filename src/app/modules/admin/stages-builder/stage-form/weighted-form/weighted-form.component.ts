import { Component, Input, OnInit } from '@angular/core';
import { FormArray, FormGroup } from '@angular/forms';
import { Stage } from '@shared/models/stages.model';
import { Counter } from '@shared/components/form-inputs/components/counter/counter';
import { WeightedFormService } from './weighted-form.service';
import { FIELD_INDEX_DECIMAL_FORMAT } from '@shared/constants/general';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { TranslateService } from '@ngx-translate/core';
import { ToastService } from '@shared/services/toast/toast.service';

@Component({
	selector: 'hyr-weighted-form',
	templateUrl: './weighted-form.component.html',
	styleUrls: ['./weighted-form.component.scss'],
})
export class WeightedFormComponent implements OnInit {
	@Input() formGroup!: FormGroup;
	@Input() stageDetails: Stage | null = null;
	numberOfWeightedFormFields!: Counter;
	FIELD_INDEX_DECIMAL_FORMAT = FIELD_INDEX_DECIMAL_FORMAT;

	constructor(
		public weightedFormService: WeightedFormService,
		private modalService: NgbModal,
		private translateService: TranslateService,
		private toastService: ToastService,
	) {}

	get weightedFormFields(): FormArray {
		return this.formGroup.get('weightedFormFields') as FormArray;
	}

	ngOnInit(): void {
		const numberOfweightedFields = this.stageDetails?.weighted_form_fields?.length ?? 0;
		this.initializeWeightedForm({ numberOfweightedFields });
		if (numberOfweightedFields) {
			this.generateWeightedFormFields();
		}
	}

	initializeWeightedForm({ numberOfweightedFields }: { numberOfweightedFields: number }): void {
		this.numberOfWeightedFormFields = this.weightedFormService.initializeNumberOfWeightedFormFields({
			numberOfweightedFields,
		});
		this.weightedFormService.initializeWeightedFormControls({
			formGroup: this.formGroup,
			numberOfWeightedFormFields: this.numberOfWeightedFormFields,
		});
	}

	generateWeightedFormFields() {
		this.weightedFormService.generateFormGroupWithWeightedFields({
			formGroup: this.formGroup,
			weightedFieldsData: this.stageDetails?.weighted_form_fields || [],
		});
	}

	addWeightedFormFields(): void {
		this.weightedFormService.addWeightedFormField({
			formGroup: this.formGroup,
		});
	}

	removeLastWeightedFormField(): void {
		const weightedFormFieldsLength = this.weightedFormFields?.length;
		if (!weightedFormFieldsLength) {
			return;
		}
		const neWweightedFormFieldsLength = weightedFormFieldsLength - 1;
		this.weightedFormFields.removeAt(neWweightedFormFieldsLength);
	}

	levelGroup({ index }: { index: number }): FormGroup {
		return this.weightedFormFields.controls[index] as FormGroup;
	}

	removeWeightedFormItem(index: number): void {
		const modal = this.modalService.open(ModalComponent, { centered: true });
		modal.componentInstance.body = this.translateService.instant(
			'settings.stages_builder.are_you_sure_you_want_to_delete',
		);
		modal.componentInstance.header = this.translateService.instant('others.delete');

		modal.result
			.then(() => {
				this.weightedFormFields.removeAt(index);
				const numberOfWeightedFormFields = this.weightedFormFields.length;
				if (this.numberOfWeightedFormFields) {
					this.numberOfWeightedFormFields.value = numberOfWeightedFormFields;
				}
				this.formGroup.get('numberOfWeightedFormFields')?.setValue(numberOfWeightedFormFields);
				this.toastService.showToastMessage({
					message: this.translateService.instant('settings.stages_builder.deleted_successfully'),
				});
			})
			.catch(() => {})
			.finally();
	}
}
