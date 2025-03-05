import { Component, Input, OnInit } from '@angular/core';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { FormArray, FormGroup } from '@angular/forms';
import { WeightedFormService } from '@modules/admin/stages-builder/stage-form/weighted-form/weighted-form.service';
import { CriteriaField } from '@shared/models/stages.model';
import { DynamicInput, Option } from '@shared/models/dynamic-input.model';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
	selector: 'hyr-weighted-stage-criteria-fields-modal',
	templateUrl: './weighted-stage-criteria-fields-modal.component.html',
	styleUrls: ['./weighted-stage-criteria-fields-modal.component.scss'],
})
export class WeightedStageCriteriaFieldsModalComponent implements OnInit {
	@Input() criteriaFields: CriteriaField[] = [];
	@Input() options: Option[] = [];
	modalSchema: ModalWrapper = { title: 'settings.stages_builder.calculations' };
	formGroup = new FormGroup({});
	inputsSchema: DynamicInput[] = [];

	constructor(private weightedFormService: WeightedFormService, private modalService: NgbActiveModal) {}

	ngOnInit(): void {
		this.initializeInputs();
	}

	private initializeInputs() {
		this.inputsSchema = this.weightedFormService.getWeightedScoreSchema({ options: this.options });
		this.formGroup.addControl('criteria_fields', new FormArray([]));
		this.weightedFormService.generateFormGroupWithFields({
			formGroup: this.formGroup,
			controlName: 'criteria_fields',
			criteriaFields: this.criteriaFields,
		});
		this.disableUnusedOptions();
	}

	disableUnusedOptions() {
		this.options = this.weightedFormService.disableUsedOptions({
			formArray: this.criteriaFormFields,
			options: this.options,
		});
	}

	get criteriaFormFields(): FormArray {
		return this.formGroup.get('criteria_fields') as FormArray;
	}

	levelGroup({ index }: { index: number }): FormGroup {
		return this.criteriaFormFields.controls[index] as FormGroup;
	}

	get weightedFormFields(): FormArray {
		return this.formGroup.get('criteria_fields') as FormArray;
	}

	removeWeightedFormItem({ index }: { index: number }): void {
		this.weightedFormService.removeWeightedFormItem().subscribe(({ submitted }) => {
			if (submitted) {
				this.criteriaFormFields.removeAt(index);
				this.disableUnusedOptions();
			}
		});
	}

	addWeightedFormFields(): void {
		this.weightedFormService.addWeightedFormField({
			formGroup: this.formGroup,
			keys: ['id', 'point'],
			controlName: 'criteria_fields',
		});
	}

	clearCriteriasIdAndDisableOptions({
		isClear,
		formGroup,
	}: {
		id?: string;
		isClear?: boolean;
		formGroup?: FormGroup;
	}): void {
		if (isClear) {
			formGroup?.get('id')?.reset();
		}
		this.disableUnusedOptions();
	}

	submitForm(): void {
		this.formGroup.markAllAsTouched();
		if (!this.formGroup.valid) {
			return;
		}
		this.modalService.close({ modifiedCriteriaFields: this.formGroup?.value?.criteria_fields });
	}
}
