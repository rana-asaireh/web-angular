import { Component, Input, OnChanges, OnInit } from '@angular/core';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CheckListItem } from '@shared/models/stages.model';
import { ChecklistAction, ChecklistResponse } from '@shared/models/checklist.mode';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { USER_TYPES } from '@shared/constants/users';
import { ALPHA_REGEX } from '@shared/constants/regex';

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
		key: 'referrer_name',
		label: 'talent_acquisition.referrer_name',
		validations: {
			exists: true,
			pattern: ALPHA_REGEX,
		},
	};
	referrerEmail: DynamicInput = {
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		key: 'referrer_email',
		label: 'talent_acquisition.referrer_email',
		validations: {
			exists: true,
			isEmail: true,
		},
	};
	referrerFeedback: DynamicInput = {
		type: INPUT_BUILDER_TYPES.FREE_TEXT,
		key: 'referrer_feedback',
		label: 'talent_acquisition.reference_feedback',
		validations: {
			exists: true,
			min: 10,
			max: 256,
		},
		config: {
			removeControllerOnDestroy: true,
			autoResize: true,
		},
	};
	companyNameInputData: DynamicInput = {
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		key: 'reference_company_name',
		label: 'talent_acquisition.company_name',
	};
	jobTitleInputData: DynamicInput = {
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		key: 'reference_job_title',
		label: 'talent_acquisition.job_title',
	};
	mobileNumberInputData: DynamicInput = {
		type: INPUT_BUILDER_TYPES.PHONE,
		key: 'reference_phone_number',
		label: 'talent_acquisition.mobile_number',
	};

	maximumNumberOfReferences = 1;
	isFirstLevelInCharge = false;
	isSecondLevelInCharge = false;
	completedForms: boolean[] = [];
	isCandidate = this.currentUserService.getUserType() === USER_TYPES.JOB_SEEKER;

	constructor(private fb: FormBuilder, private currentUserService: CurrentUserService) {}

	ngOnInit(): void {
		this.completedForms = [];
		this.formGroup.addControl('referrersFormArray', this.fb.array([]));
		this.addReferrers({ answer: this.lastAction?.input_definition.answer });
		this.maximumNumberOfReferences = this.item?.input_definition?.maximum_number_of_references || 1;
	}
	ngOnChanges() {
		this.isFirstLevelInCharge = this.item.incharge.includes(this.item.incharge_levels?.[0]?.incharge?.[0] || '');
		this.isSecondLevelInCharge = this.item.incharge.includes(this.item.incharge_levels?.[1]?.incharge?.[0] || '');
	}

	addReferrers({ answer }: { answer?: string[] }): void {
		if (!answer?.length) {
			this.completedForms.push(false);
			this.addFormArrayToFormGroup({});
		} else {
			answer.forEach(item => {
				const referenceCheckFormData = item.split(',');

				if (referenceCheckFormData?.length === 3 || referenceCheckFormData?.[3] === 'submitted') {
					this.completedForms.push(true);
				} else {
					this.completedForms.push(false);
				}

				const [
					referrerNameValue,
					referrerEmailValue,
					referrerFeedbackValue,
					companyNameValue,
					jobTitleValue,
					mobileNumberValue,
				] = referenceCheckFormData;

				this.addFormArrayToFormGroup({
					referrerNameValue,
					referrerEmailValue,
					referrerFeedbackValue,
					companyNameValue,
					jobTitleValue,
					mobileNumberValue,
				});
			});
		}
	}

	addFormArrayToFormGroup({
		referrerNameValue,
		referrerEmailValue,
		referrerFeedbackValue,
		companyNameValue,
		jobTitleValue,
		mobileNumberValue,
	}: {
		referrerNameValue?: string;
		referrerEmailValue?: string;
		referrerFeedbackValue?: string;
		companyNameValue?: string;
		jobTitleValue?: string;
		mobileNumberValue?: string;
	}) {
		const formToAdd = this.fb.group({
			[this.referrerName.key]: [referrerNameValue ?? '', Validators.required],
			[this.referrerEmail.key]: [referrerEmailValue ?? '', [Validators.required, Validators.email]],
			...(this.lastAction && { [this.referrerFeedback.key]: [referrerFeedbackValue ?? '', Validators.required] }),
			[this.companyNameInputData.key]: [{ value: companyNameValue ?? '', disabled: true }],
			[this.jobTitleInputData.key]: [{ value: jobTitleValue ?? '', disabled: true }],
			[this.mobileNumberInputData.key]: [{ value: mobileNumberValue ?? '', disabled: true }],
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
}
