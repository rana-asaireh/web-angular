import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { INPUT_BUILDER_TYPES, MAX_INPUT_CHARACTERS_LONG_LIMIT } from '@shared/constants/inputs';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CheckListItem } from '@shared/models/stages.model';
import { ChecklistAction, ChecklistResponse } from '@shared/models/checklist.mode';
import { ALPHA_REGEX } from '@shared/constants/regex';
import { LocalizedDatePipe } from '@shared/pipes/localized-date.pipe';
import { DEFAULT_DATE_TIME_FORMAT } from '@shared/constants/general';
import { ReferenceCheckEasyApprovalDetails } from '@shared/models/reference-check';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { USER_TYPES } from '@shared/constants/users';
import { deepEqual } from '@shared/utilities/object';
import { CHECKLIST_INCHARGE_STATUS } from '@shared/constants/stages';
import { Counter } from '@shared/components/form-inputs/components/counter/counter';

@Component({
	selector: 'hyr-reference-check-form',
	templateUrl: './reference-check-form.component.html',
	styleUrls: ['./reference-check-form.component.scss'],
})
export class ReferenceCheckFormComponent implements OnInit, OnChanges {
	@Input() formGroup!: FormGroup;
	@Input() editableMode?: boolean;
	@Input() enabledChecklistItem!: boolean;
	@Input() item!: CheckListItem;
	@Input() itemValue?: ChecklistResponse;
	@Input() lastAction?: ChecklistAction;
	referrerName: DynamicInput = {
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		key: 'reference_name',
		label: 'talent_acquisition.referrer_name',
		validations: {
			exists: true,
			pattern: ALPHA_REGEX,
		},
	};
	referrerEmail: DynamicInput = {
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		key: 'reference_email',
		label: 'talent_acquisition.referrer_email',
		validations: {
			exists: true,
			isEmail: true,
		},
	};
	referrerFeedback: DynamicInput = {
		type: INPUT_BUILDER_TYPES.FREE_TEXT,
		key: 'reference_feedback',
		label: 'talent_acquisition.reference_feedback',
		validations: {
			exists: true,
			min: 10,
			max: MAX_INPUT_CHARACTERS_LONG_LIMIT,
		},
		config: {
			removeControllerOnDestroy: true,
			autoResize: true,
			maxRows: 100, // TODO: to be removed, this config added , to allow copy paste for long texts (HYR-5885 )
		},
	};
	companyNameInputData: DynamicInput = {
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		key: 'reference_company_name',
		label: 'talent_acquisition.company_name',
		validations: {
			exists: true,
		},
	};
	jobTitleInputData: DynamicInput = {
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		key: 'reference_job_title',
		label: 'talent_acquisition.job_title',
		validations: {
			exists: true,
		},
	};
	mobileNumberInputData: DynamicInput = {
		type: INPUT_BUILDER_TYPES.PHONE,
		key: 'reference_phone_number',
		label: 'talent_acquisition.mobile_number',
		validations: {
			exists: true,
		},
	};
	submissionDate: DynamicInput = {
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		key: 'submission_date',
		label: 'talent_acquisition.submission_date',
		validations: {
			exists: true,
		},
	};
	questionInput: DynamicInput = {
		key: 'question',
		label: 'talent_acquisition.question',
		type: INPUT_BUILDER_TYPES.FREE_TEXT,
		validations: {
			exists: true,
		},
	};
	questionsCounter = new Counter({
		key: 'questionsCounter',
		value: 1,
		label: '',
		config: {
			isDisabled: true,
			hideTopLabel: true,
			min: 1,
		},
		validation: { min: 1 },
	});

	maximumNumberOfReferences = 1;
	minimumNumberOfReferences = 1;
	isFirstLevelInCharge = false;
	isSecondLevelInCharge = false;
	completedForms: boolean[] = [];
	isJobseeker = false;
	currentInchargeIndex = 0;

	USER_TYPES = USER_TYPES;
	constructor(
		private fb: FormBuilder,
		private localizedDatePipe: LocalizedDatePipe,
		private currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {
		this.isJobseeker = this.currentUserService.getUserType() === USER_TYPES.JOB_SEEKER;
		this.completedForms = [];
		this.formGroup.addControl('referrersFormArray', this.fb.array([]));
		this.addReferrers({ referenceCheck: this.lastAction?.reference_check });
		this.setReferenceLimits();
	}
	ngOnChanges(changes: SimpleChanges) {
		this.isFirstLevelInCharge = this.item.incharge.includes(this.item.incharge_levels?.[0]?.incharge?.[0] || '');
		this.isSecondLevelInCharge = this.item.incharge.includes(this.item.incharge_levels?.[1]?.incharge?.[0] || '');
		this.currentInchargeIndex = 0;

		if (this.itemValue?.checklist?.incharge_levels) {
			this.currentInchargeIndex =
				this.itemValue?.checklist?.incharge_levels?.findIndex(
					level => level.status === CHECKLIST_INCHARGE_STATUS.PENDING,
				) || 0;
		}

		if (changes?.lastAction && !deepEqual(changes?.lastAction?.previousValue, changes?.lastAction?.currentValue)) {
			if (this.formGroup.get('referrersFormArray')) {
				this.completedForms = [];
				(this.formGroup.get('referrersFormArray') as FormArray)?.clear();
				this.addReferrers({ referenceCheck: this.lastAction?.reference_check });
			}
		}
	}

	setReferenceLimits(): void {
		const inputDefinition = this.item?.input_definition;
		this.maximumNumberOfReferences = inputDefinition?.maximum_number_of_references ?? 1;
		this.minimumNumberOfReferences = inputDefinition?.minimum_number_of_references ?? 1;
	}

	addReferrers({ referenceCheck }: { referenceCheck?: ReferenceCheckEasyApprovalDetails[] }): void {
		if (!referenceCheck?.length) {
			this.completedForms.push(false);
			this.addFormArrayToFormGroup();
		} else {
			referenceCheck.forEach(reference => {
				if (reference.reference_feedback || reference.reference_status) {
					this.completedForms.push(true);
				} else {
					this.completedForms.push(false);
				}

				this.addFormArrayToFormGroup(reference);
			});
		}
	}

	addFormArrayToFormGroup(referenceCheck?: ReferenceCheckEasyApprovalDetails) {
		const requiredValidation = this.isSecondLevelInCharge ? Validators.required : Validators.nullValidator;
		const formToAdd = this.fb.group({
			[this.referrerName.key]: [referenceCheck?.reference_name ?? '', Validators.required],
			[this.referrerEmail.key]: [referenceCheck?.reference_email ?? '', [Validators.required, Validators.email]],
			[this.companyNameInputData.key]: [referenceCheck?.reference_company_name ?? '', Validators.required],
			[this.jobTitleInputData.key]: [referenceCheck?.reference_job_title ?? '', Validators.required],
			[this.mobileNumberInputData.key]: [referenceCheck?.reference_phone_number ?? '', Validators.required],
			...(!this.isJobseeker &&
				(this.currentInchargeIndex === 2 || this.currentInchargeIndex === -1) && {
					[this.referrerFeedback.key]: [
						referenceCheck?.reference_feedback ?? '',
						[
							requiredValidation,
							Validators.minLength(10),
							Validators.maxLength(MAX_INPUT_CHARACTERS_LONG_LIMIT),
						],
					],
					[this.submissionDate.key]: [
						referenceCheck?.reference_submission_date
							? this.localizedDatePipe.transform(
									referenceCheck?.reference_submission_date,
									DEFAULT_DATE_TIME_FORMAT,
							  )
							: '',
					],
				}),
			[this.questionsCounter.key]: [1],
			feedback_questions: referenceCheck?.feedback_questions?.length
				? this.fb.array(
						referenceCheck.feedback_questions.map(question =>
							this.fb.group({
								[this.questionInput.key]: [question.question, Validators.required],
							}),
						),
				  )
				: new FormArray([new FormGroup({})]),
		});

		this.referrerFormArray.push(formToAdd);
	}

	removeReferrer({ index }: { index: number }): void {
		this.completedForms.splice(index, 1);
		this.referrerFormArray.removeAt(index);
	}

	get referrerFormArray(): FormArray {
		return this.formGroup.controls.referrersFormArray as FormArray;
	}

	getFeedbackQuestionsFormArray(index: number): FormArray {
		return this.referrerFormArray.at(index).get('feedback_questions') as FormArray;
	}

	isSecondLevelFeildsDisabled({ index }: { index: number }): boolean {
		return (
			!this.enabledChecklistItem || this.isFirstLevelInCharge || !this.lastAction || this.completedForms[index]
		);
	}

	addFeedbackQuestion({ index }: { index: number }): void {
		this.getFeedbackQuestionsFormArray(index).push(new FormGroup({}));
	}

	removeFeedbackQuestion({ index }: { index: number }): void {
		const feedbackQuestions = this.getFeedbackQuestionsFormArray(index);

		if (feedbackQuestions.length === 1) {
			return;
		}
		feedbackQuestions.removeAt(feedbackQuestions.length - 1);
	}
}
