import { Component, Input, OnInit, OnChanges, SimpleChanges, ChangeDetectorRef } from '@angular/core';
import { WeightedFormField, WeightedFormItemPayload } from '@shared/models/weighted-form-model';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { WeightedActionFormService } from './weighted-action-form.service';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { FormArray, FormControl, FormGroup } from '@angular/forms';
import { TalentAcquisitionService } from '@modules/admin/talent-acquisition/services/talent-acquisition.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { NUMBERS_REGEX, NUMBER_ROUND_2_DIGITS } from '@shared/constants/general';

@Component({
	selector: 'hyr-weighted-action-form',
	templateUrl: './weighted-action-form.component.html',
	styleUrls: ['./weighted-action-form.component.scss'],
})
export class WeightedActionFormComponent implements OnInit, OnChanges {
	@Input() actionFieldsData: WeightedFormField[] = [];
	@Input() currentStageId = '';
	@Input() applicationId = '';
	actionFormSchemas: WeightedFormField[] = [];
	formGroup: FormGroup = new FormGroup({});
	weightedFormArray: FormArray = new FormArray([]);
	NUMBER_ROUND_2_DIGITS = NUMBER_ROUND_2_DIGITS;

	value: DynamicInput = {
		key: 'value',
		label: 'settings.stages_builder.value',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: {
			isFloat: true,
			pattern: NUMBERS_REGEX,
			min: 0,
			max: 100,
		},
	};

	label: DynamicInput = {
		key: 'fieldLabel',
		label: 'settings.stages_builder.criteria_name',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
	};

	weight: DynamicInput = {
		key: 'weight',
		label: 'settings.stages_builder.weight',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
	};
	totalScore = 0;

	constructor(
		private weightedActionFormService: WeightedActionFormService,
		private ref: ChangeDetectorRef,
		private talentService: TalentAcquisitionService,
		private toastService: ToastService,
		private translateService: TranslateService,
	) {}

	ngOnInit(): void {
		this.handleWeightedActionFieldsControl();
		this.loadWeightedActionFields();
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes.actionFieldsData?.currentValue?.length) {
			this.totalScore = 0;
			this.loadWeightedActionFields();
		}
	}

	handleWeightedActionFieldsControl(): void {
		this.weightedFormArray = new FormArray([]);
		this.formGroup.addControl('weightedForm', this.weightedFormArray);
		this.ref.detectChanges();
	}

	addWeightFormArray(weightItem: WeightedFormField): void {
		const formArrayControls = {
			[this.value.key]: new FormControl(weightItem.value ?? 0),
			[this.label.key]: new FormControl(weightItem.fieldLabel),
			[this.weight.key]: new FormControl(weightItem.weight + '%'),
			['_id']: new FormControl(weightItem._id),
		};
		this.weightedFormArray.push(new FormGroup(formArrayControls));
		this.weightedFormArray.controls.forEach(control => {
			formArrayControls[this.value.key].valueChanges.subscribe(value => {
				this.calculateWeightTotalScoreValue({ value, index: this.weightedFormArray.controls.indexOf(control) });
			});
		});
	}

	loadWeightedActionFields(): void {
		if (!this.actionFieldsData || !this.actionFieldsData.length) {
			this.actionFormSchemas = [];
			return;
		}

		this.actionFormSchemas = this.weightedActionFormService.processWeightedActionFields(this.actionFieldsData);
		this.weightedFormArray.clear();
		this.actionFormSchemas.forEach(field => {
			this.addWeightFormArray(field);
		});
	}

	saveWeightedFormItemData(): void {
		if (!this.weightedFormArray.valid) {
			this.weightedFormArray.markAllAsTouched();
			return;
		}
		const values: WeightedFormItemPayload[] = [];
		for (const field of this.weightedFormArray.value) {
			values.push({ value: Number(field.value), _id: field._id });
		}
		this.talentService
			.updateWeightedActionFormItems({
				applicationId: this.applicationId,
				stageId: this.currentStageId,
				weightedFormData: { weighted_form_fields: values },
			})
			.subscribe(res => {
				if (res) {
					this.toastService.show(
						this.translateService.instant('settings.stages_builder.weighted_form_submitted_successfully'),
						{ classname: 'bg-success text-light' },
					);
				}
			});
	}
	calculateWeightTotalScoreValue({ value, index }: { value: number | string; index: number }): void {
		this.totalScore = this.weightedFormArray.value.reduce(
			(sum: number, field: { value: string; weight: number }, i: number) => {
				const weightValue = Number(String(field.weight).replace('%', '')) ?? 0;
				const fieldValue = Number(index === i ? value ?? 0 : field.value) ?? 0;
				return sum + fieldValue * (weightValue / 100);
			},
			0,
		);
	}
}
