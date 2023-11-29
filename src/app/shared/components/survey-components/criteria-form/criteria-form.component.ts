import {
	ChangeDetectorRef,
	Component,
	EventEmitter,
	Input,
	OnChanges,
	OnInit,
	Output,
	SimpleChanges,
} from '@angular/core';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { FormArray, FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { Counter } from '@shared/components/form-inputs/components/counter/counter';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { EVALUATION_FORM_QUESTION_TYPES, EVALUATION_TYPE } from '@shared/constants/general';
import { TextArea } from '@shared/components/form-inputs/components/textarea/textarea';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';

@Component({
	selector: 'hyr-criteria-form',
	templateUrl: './criteria-form.component.html',
	styleUrls: ['./criteria-form.component.scss'],
})
export class CriteriaFormComponent implements OnInit, OnChanges {
	@Output() formSubmitted = new EventEmitter<any>();
	@Input() criteriaFormItem = { _id: '', name: '' };
	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() evaluationFormDetails: any;
	@Input() action = 'create';
	@Input() evaluationFormScore!: number;
	@Input() type = EVALUATION_TYPE.SURVEY_FORM;
	@Input() hideCommentSectionInEvaluationForm!: Boolean;
	@Input() criteriaFormIndex = 0;
	@Input() criteriaFormLength = 0;
	@Output() removeSectionClicked = new EventEmitter<any>();
	@Output() moveUpSectionClicked = new EventEmitter<any>();
	@Output() moveDownSectionClicked = new EventEmitter<any>();
	showWeightShouldBe100 = false;
	showWeightShouldBeLessThan100 = false;
	showCategoryWeightShouldBeZero = false;
	questionTypes = EVALUATION_FORM_QUESTION_TYPES;
	evaluationTypes = EVALUATION_TYPE;
	totalCriteriaWeight!: InputBase<string>;
	criteriaCount = new Counter({
		key: 'criteriaCount',
		value: 1,
		label: '',
		validation: {
			required: true,
		},
		config: {
			isDisabled: true,
			hideTopLabel: true,
			min: 1,
		},
	});
	criteriaWeight!: InputBase<string>;
	criteriaName: InputBase<string> = new TextArea({
		key: 'name',
		label: 'settings.evaluation_form.criteria_name',
		placeholder: 'settings.evaluation_form.criteria_name',
		validation: {
			required: true,
		},
	});
	criterionType = new Dropdown({
		key: 'type',
		value: EVALUATION_FORM_QUESTION_TYPES.WEIGHTED_QUESTION,
		label: 'type',
		placeholder: 'type',
		config: {
			translationsPrefix: 'settings.evaluation_form',
		},
		options: [
			{
				id: 0,
				key: EVALUATION_FORM_QUESTION_TYPES.WEIGHTED_QUESTION,
				value: EVALUATION_FORM_QUESTION_TYPES.WEIGHTED_QUESTION,
			},
			{
				id: 1,
				key: EVALUATION_FORM_QUESTION_TYPES.YES_NO_QUESTION,
				value: EVALUATION_FORM_QUESTION_TYPES.YES_NO_QUESTION,
			},
			{
				id: 2,
				key: EVALUATION_FORM_QUESTION_TYPES.FREE_QUESTION,
				value: EVALUATION_FORM_QUESTION_TYPES.FREE_QUESTION,
			},
		],
		validation: {
			required: true,
		},
	});
	optional: InputBase<boolean> = new Checkbox({
		key: 'optional',
		label: 'settings.stages_builder.optional',
		value: false,
		config: {
			hideTopLabel: true,
		},
	});
	EVALUATION_FORM_QUESTION_TYPES = EVALUATION_FORM_QUESTION_TYPES;

	constructor(
		private inputsGenerator: InputsGeneratorService,
		private fb: FormBuilder,
		private changeDetectRef: ChangeDetectorRef,
	) {}

	ngOnInit(): void {}

	ngOnChanges(changes: SimpleChanges): void {
		this.formGroup.addControl('criteriaForms', new FormGroup({}));
		if (changes.evaluationFormScore && changes.evaluationFormScore?.currentValue !== undefined) {
			this.initializeCriteriaFormvalue();
		}
		// generate and populate update form when evaluationFormDetails available
		if (this.action === 'update') {
			this.generateUpdateCriteriaForm();
		} else {
			this.initializeCriteriaForm();
		}
	}

	initializeCriteriaFormvalue(): void {
		this.totalCriteriaWeight = new TextBox({
			key: 'totalCriteriaWeight',
			label: 'settings.evaluation_form.weight',
			placeholder: 'settings.evaluation_form.weight',
			type: 'number',
			validation: {
				required: true,
				min: 0,
				max: this.evaluationFormScore,
			},
		});

		this.criteriaWeight = new TextBox({
			key: 'weight',
			label: 'settings.evaluation_form.weight',
			placeholder: 'settings.evaluation_form.weight',
			type: 'number',
			validation: {
				required: true,
				min: 1,
				max: this.evaluationFormScore,
			},
		});
	}

	validateInnerWeights(): void {
		let innerCriteriaWeights = 0;
		let numberOfFreeQuestions = 0;
		let numberOfYesNoQuestions = 0;
		// get inner inputs total weight
		this.criterias.controls.forEach((weight: FormGroup) => {
			if (
				weight?.controls?.weight?.value &&
				weight?.controls?.type?.value === EVALUATION_FORM_QUESTION_TYPES.WEIGHTED_QUESTION
			) {
				innerCriteriaWeights += Number(weight?.controls?.weight?.value);
			} else if (weight?.controls?.type?.value === EVALUATION_FORM_QUESTION_TYPES.FREE_QUESTION) {
				numberOfFreeQuestions++;
			} else if (weight?.controls?.type?.value === EVALUATION_FORM_QUESTION_TYPES.YES_NO_QUESTION) {
				numberOfYesNoQuestions++;
			}
		});
		if (numberOfYesNoQuestions === this.criterias.controls.length) {
			this.showWeightShouldBe100 = false;
			this.showWeightShouldBeLessThan100 = false;
			this.showCategoryWeightShouldBeZero = Number(this.totalCriteriaWeightControl.value) !== 0;
		} else if (numberOfFreeQuestions && innerCriteriaWeights >= this.evaluationFormScore) {
			this.showWeightShouldBe100 = false;
			this.showCategoryWeightShouldBeZero = false;
		} else if (!numberOfFreeQuestions && innerCriteriaWeights !== this.evaluationFormScore) {
			this.showWeightShouldBe100 = true;
			this.showWeightShouldBeLessThan100 = false;
			this.showCategoryWeightShouldBeZero = false;
		} else {
			this.showWeightShouldBe100 = false;
			this.showWeightShouldBeLessThan100 = false;
			this.showCategoryWeightShouldBeZero = false;
		}
	}

	// max total should be 100 and min = 0
	totalCriteriaWeightUpdated(): void {
		if (
			this.totalCriteriaWeightControl.value < 0 ||
			this.totalCriteriaWeightControl.value > this.evaluationFormScore
		) {
			this.totalCriteriaWeightControl.patchValue(0);
		}
		if (this.showCategoryWeightShouldBeZero && Number(this.totalCriteriaWeightControl.value) === 0) {
			this.showCategoryWeightShouldBeZero = false;
		} else {
			this.validateInnerWeights();
		}
	}

	removeSpaces(name: string): string {
		if (name) {
			return name.replace(/ /g, '');
		}
		return '';
	}

	// get totalCriteriaWeight control for apply update
	get totalCriteriaWeightControl(): FormControl {
		return this.criteriaForms.controls[this.removeSpaces(this.criteriaFormItem.name)].get(
			'totalCriteriaWeight',
		) as FormControl;
	}

	// get criteriaForms control
	get criteriaForms(): any {
		return this.formGroup.get('criteriaForms') as FormGroup;
	}

	// get criterias control
	get criterias(): any {
		return this.criteriaForms.controls[this.removeSpaces(this.criteriaFormItem.name)]?.get(
			'criterias',
		) as FormArray;
	}

	get criteriaListCount(): any {
		return this.criteriaForms.controls[this.removeSpaces(this.criteriaFormItem.name)].controls
			.criteriaCount as FormControl;
	}

	// initialize empty criteria form
	initializeCriteriaForm(): void {
		this.criteriaForms.addControl(
			this.removeSpaces(this.criteriaFormItem.name),
			this.fb.group({
				name: new FormControl(this.criteriaFormItem.name),
				totalCriteriaWeight: this.inputsGenerator.generateFormControl(this.totalCriteriaWeight),
				criteriaCount: this.inputsGenerator.generateFormControl(this.criteriaCount),
				criterias: this.fb.array([
					new FormGroup({
						name: this.inputsGenerator.generateFormControl(this.criteriaName),
						weight: this.inputsGenerator.generateFormControl(this.criteriaWeight),
						type: this.inputsGenerator.generateFormControl(this.criterionType),
					}),
				]),
			}),
		);
	}

	// to get item index when select category from the side panel for update case
	getItemIndex(): number {
		return this.evaluationFormDetails.categories.findIndex((element: any) => {
			return this.removeSpaces(element?.name) === this.removeSpaces(this.criteriaFormItem.name);
		});
	}

	// build and populate update form with data
	generateUpdateCriteriaForm(): void {
		// if selected category not already preselected then
		// initialize empty criteria form with empty category schema [in update case]
		if (this.getItemIndex() < 0) {
			this.initializeCriteriaForm();
			this.evaluationFormDetails.categories.push({
				criteria: [
					{
						display_name: '',
						weight: null,
						type: EVALUATION_FORM_QUESTION_TYPES.WEIGHTED_QUESTION,
					},
				],
				name: this.criteriaFormItem.name,
				weight: null,
				_id: this.removeSpaces(this.criteriaFormItem.name),
			});
		}

		this.criteriaForms.addControl(
			this.removeSpaces(this.criteriaFormItem.name),
			this.fb.group({
				name: new FormControl(this.criteriaFormItem.name),
				totalCriteriaWeight: this.inputsGenerator.generateFormControl(this.totalCriteriaWeight),
				criteriaCount: this.inputsGenerator.generateFormControl(this.criteriaCount),
				criterias: this.fb.array(
					this.evaluationFormDetails.categories[this.getItemIndex()].criteria.map((criterion: any) => {
						return new FormGroup({
							...(criterion.type !== EVALUATION_FORM_QUESTION_TYPES.FREE_QUESTION && {
								name: this.inputsGenerator.generateFormControl(this.criteriaName),
							}),
							...(criterion.type === EVALUATION_FORM_QUESTION_TYPES.WEIGHTED_QUESTION && {
								weight: this.inputsGenerator.generateFormControl(this.criteriaWeight),
							}),
							type: this.inputsGenerator.generateFormControl(this.criterionType),
							optional: this.inputsGenerator.generateFormControl(this.optional),
						});
					}),
				),
			}),
		);
		this.changeDetectRef.detectChanges();
		this.totalCriteriaWeightControl.patchValue(this.evaluationFormDetails.categories[this.getItemIndex()].weight);
		this.criterias.patchValue(
			this.evaluationFormDetails.categories[this.getItemIndex()].criteria.map((item: any) => {
				return {
					name: item.display_name,
					weight: item.weight,
					type: item.type,
					optional: !!item.optional,
				};
			}),
		);
		this.criteriaListCount.patchValue(this.criterias.length);
		this.validateInnerWeights();
	}

	addCriteria(): void {
		this.criterias.push(
			new FormGroup({
				name: this.inputsGenerator.generateFormControl(this.criteriaName),
				weight: this.inputsGenerator.generateFormControl(this.criteriaWeight),
				type: this.inputsGenerator.generateFormControl(this.criterionType),
				optional: this.inputsGenerator.generateFormControl(this.optional),
			}),
		);
	}

	removeLatestCriteria(): void {
		if (this.criterias.length - 1) {
			this.criterias.removeAt(this.criterias.length - 1);
			this.validateInnerWeights();
		}
	}

	removeCriteria(index: number): void {
		if (this.criterias.length > 1) {
			this.criterias.removeAt(index);
			this.criteriaListCount?.setValue(this.criterias.length);
			this.validateInnerWeights();
		}
	}

	criterionTypeChanged(event: any, form: FormGroup): void {
		switch (event.id) {
			case EVALUATION_FORM_QUESTION_TYPES.YES_NO_QUESTION:
				form.removeControl(this.criteriaWeight.key);
				if (!form.get(this.criteriaName.key)) {
					form.addControl(this.criteriaName.key, this.inputsGenerator.generateFormControl(this.criteriaName));
				}
				break;
			case EVALUATION_FORM_QUESTION_TYPES.WEIGHTED_QUESTION:
				if (!form.get(this.criteriaName.key)) {
					form.addControl(this.criteriaName.key, this.inputsGenerator.generateFormControl(this.criteriaName));
				}
				if (!form.get(this.criteriaWeight.key)) {
					form.addControl(
						this.criteriaWeight.key,
						this.inputsGenerator.generateFormControl(this.criteriaWeight),
					);
				}
				break;
			case EVALUATION_FORM_QUESTION_TYPES.FREE_QUESTION:
				form.removeControl(this.criteriaName.key);
				form.removeControl(this.criteriaWeight.key);
				break;
		}
		this.validateInnerWeights();
	}
}
