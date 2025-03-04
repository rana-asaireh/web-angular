import { Component, Input, OnInit } from '@angular/core';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { FormArray, FormGroup } from '@angular/forms';
import { WeightedFormService } from '@modules/admin/stages-builder/stage-form/weighted-form/weighted-form.service';
import { CriteriaField } from '@shared/models/stages.model';
import { Option } from '@shared/models/dynamic-input.model';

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
	inputsSchema = [
		{
			key: 'name',
			label: 'settings.stages_builder.name',
			type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
			validations: {
				exists: true,
			},
		},
		{
			key: 'point',
			label: 'settings.stages_builder.points',
			type: INPUT_BUILDER_TYPES.TEXT_INPUT,
			validations: {
				exists: true,
			},
		},
	];

	constructor(private weightedFormService: WeightedFormService) {}

	ngOnInit(): void {
		this.formGroup.addControl('criteria_fields', new FormArray([]));
		this.weightedFormService.generateFormGroupWithFields({
			formGroup: this.formGroup,
			controlName: 'criteria_fields',
			criteriaFields: this.criteriaFields,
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

	removeWeightedFormItem(index: number): void {
		this.weightedFormService.removeWeightedFormItem().subscribe(({ submitted }) => {
			if (submitted) {
				this.criteriaFormFields.removeAt(index);
			}
		});
	}

	addWeightedFormFields(): void {
		this.weightedFormService.addWeightedFormField({
			formGroup: this.formGroup,
			keys: ['name', 'point'],
			controlName: 'criteria_fields',
		});
	}
}
