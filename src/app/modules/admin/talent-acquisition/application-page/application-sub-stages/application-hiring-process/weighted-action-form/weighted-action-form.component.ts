import {
	Component,
	Input,
	OnInit,
	OnChanges,
	SimpleChanges,
	ChangeDetectorRef,
	Output,
	EventEmitter,
} from '@angular/core';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { WeightedActionFormService } from './weighted-action-form.service';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { FormArray, FormControl, FormGroup, Validators } from '@angular/forms';
import { TalentAcquisitionService } from '@modules/admin/talent-acquisition/services/talent-acquisition.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { NUMBER_ROUND_2_DIGITS } from '@shared/constants/general';
import { WeightedFormField, WeightedFormItemPayload } from '@shared/models/stages.model';

@Component({
	selector: 'hyr-weighted-action-form',
	templateUrl: './weighted-action-form.component.html',
	styleUrls: ['./weighted-action-form.component.scss'],
})
export class WeightedActionFormComponent implements OnInit, OnChanges {
	@Input() weightedFormActionFieldsData: WeightedFormField[] = [];
	@Input() currentStageId = '';
	@Input() applicationId = '';
	@Input() editableMode = false;
	@Input() canShowSaveButton = true;
	@Output() refreshApplicant = new EventEmitter();
	actionFormSchemas: WeightedFormField[] = [];
	formGroup: FormGroup = new FormGroup({});
	weightedFormArray: FormArray = new FormArray([]);
	NUMBER_ROUND_2_DIGITS = NUMBER_ROUND_2_DIGITS;
	weightedFormFieldsConfig: { inputData: DynamicInput; disabled: boolean }[] = [];

	value: DynamicInput = {
		key: 'value',
		label: 'settings.stages_builder.points',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: {
			exists: true,
			isFloat: true,
			min: 0,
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
		if (this.hasValidWeightedFormActionFieldsData()) {
			this.loadWeightedActionFields();
		}
		this.weightedFormFieldsConfig = this.getWeightedFormConfigFields();
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes.weightedFormActionFieldsData?.currentValue && this.hasValidWeightedFormActionFieldsData()) {
			this.totalScore = 0;
			this.loadWeightedActionFields();
		}
	}

	handleWeightedActionFieldsControl(): void {
		this.weightedFormArray = new FormArray([]);
		this.formGroup.addControl('weightedForm', this.weightedFormArray);
		this.ref?.detectChanges();
	}

	addWeightFormArray({ weightItem }: { weightItem: WeightedFormField }): void {
		const { value, fieldLabel, weight, _id: weightedItemId, editable } = weightItem;
		const isEmptyWeightValue =
			value === null ||
			(typeof value === 'string' && (value as string).trim() === '') ||
			String(value) === '0.00';
		const formArrayControls = {
			[this.value.key]: new FormControl(
				{
					value: !editable ? Number(value ?? 0) : isEmptyWeightValue ? null : Number(value),
					disabled: !editable,
				},
				[Validators.required, Validators.max(weight)],
			),
			[this.label.key]: new FormControl(fieldLabel),
			[this.weight.key]: new FormControl(weight + '%'),
			['_id']: new FormControl(weightedItemId),
		};

		this.weightedFormArray.push(new FormGroup(formArrayControls));
	}

	loadWeightedActionFields(): void {
		this.actionFormSchemas = this.weightedActionFormService.processWeightedActionFields({
			weightedFormActionFieldsData: this.weightedFormActionFieldsData,
		});
		this.weightedFormArray.clear();
		this.actionFormSchemas.forEach(field => {
			this.addWeightFormArray({ weightItem: field });
		});
		this.totalScore = this.weightedActionFormService.calculateTotalScore({
			weightedFormValues: this.weightedFormArray.getRawValue(),
			updatedValue: 0,
			updatedIndex: -1, // -1 means no index is updated yet (initial state), and the entire total score should be recalculated
		});
	}

	saveWeightedFormItemData(): void {
		if (!this.weightedFormArray.valid) {
			this.weightedFormArray.markAllAsTouched();
			return;
		}
		const weightedFormItems = this.generateWeightedFormFieldsValues();
		this.talentService
			.updateWeightedActionFormItems({
				applicationId: this.applicationId,
				stageId: this.currentStageId,
				weightedFormData: { weighted_form_fields: weightedFormItems },
			})
			.subscribe(res => {
				if (res) {
					this.toastService.showToastMessage({
						message: this.translateService.instant(
							'settings.stages_builder.weighted_form_submitted_successfully',
						),
						isWarning: false,
					});
					this.refreshApplicant.emit({});
				}
			});
	}

	calculateWeightTotalScoreValue({ value, index }: { value: number | string | Event; index: number }): void {
		const weightTotalScoreValue =
			typeof value === 'number'
				? value
				: typeof value === 'string'
				? Number(value)
				: Number((value.target as HTMLInputElement)?.value);

		if (!isNaN(weightTotalScoreValue)) {
			this.totalScore = this.weightedActionFormService.calculateTotalScore({
				weightedFormValues: this.weightedFormArray.getRawValue(),
				updatedValue: weightTotalScoreValue,
				updatedIndex: index,
			});
		}
	}

	getWeightedFormConfigFields() {
		return [
			{ inputData: this.label, disabled: true },
			{ inputData: this.value, disabled: false },
			{ inputData: this.weight, disabled: true },
		];
	}

	generateWeightedFormFieldsValues(): WeightedFormItemPayload[] {
		return this.weightedFormArray.getRawValue().map(({ _id, value, weight }: WeightedFormItemPayload) => ({
			value: Number(value ?? 0),
			_id,
			weight: +String(weight).replace('%', ''),
		}));
	}

	hasValidWeightedFormActionFieldsData(): boolean {
		return Array.isArray(this.weightedFormActionFieldsData) && this.weightedFormActionFieldsData.length > 0;
	}
}
