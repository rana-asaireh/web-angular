import { Component, Input, OnChanges, OnInit } from '@angular/core';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CheckListItem } from '@shared/models/stages.model';
import { ChecklistAction, ChecklistResponse } from '@shared/models/checklist.mode';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { USER_TYPES } from '@shared/constants/users';
import { ALPHA_REGEX } from '@shared/constants/regex';
import { CHECKLIST_STATUS_CODE } from '@shared/constants/stages';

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
	CHECKLIST_STATUS_CODE = CHECKLIST_STATUS_CODE;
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
		if (this.formGroup.get('referrersFormArray')) {
			this.editReferrers({ answer: this.lastAction?.input_definition.answer });
		}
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
				const [referrerNameValue, referrerEmailValue, referrerFeedbackValue] = referenceCheckFormData;
				this.addFormArrayToFormGroup({ referrerNameValue, referrerEmailValue, referrerFeedbackValue });
			});
		}
	}

	editReferrers({ answer }: { answer?: string[] }): void {
		this.completedForms = [];
		const isChecklistRejected = this.lastAction?.response?.status === CHECKLIST_STATUS_CODE.REJECTED;
		this.referrerFormArray.controls.forEach((control, index) => {
			const referenceCheckFormData = answer?.[index]?.split(',') || [];
			if (referenceCheckFormData?.length === 3 || referenceCheckFormData?.[3] === 'submitted') {
				this.completedForms.push(true);
			} else {
				this.completedForms.push(false);
			}
			control.patchValue({
				[this.referrerName.key]: referenceCheckFormData[0] || '',
				[this.referrerEmail.key]: referenceCheckFormData[1] || '',
				...(this.lastAction && {
					[this.referrerFeedback.key]: isChecklistRejected ? '' : referenceCheckFormData[2] || '',
				}),
			});
			isChecklistRejected
				? control.removeValidators(Validators.required)
				: control.addValidators(Validators.required);
			control.updateValueAndValidity();
		});
	}

	private addFormArrayToFormGroup({
		referrerNameValue,
		referrerEmailValue,
		referrerFeedbackValue,
	}: {
		referrerNameValue?: string;
		referrerEmailValue?: string;
		referrerFeedbackValue?: string;
	}) {
		const formToAdd = this.fb.group({
			[this.referrerName.key]: [referrerNameValue ?? '', Validators.required],
			[this.referrerEmail.key]: [referrerEmailValue ?? '', [Validators.required, Validators.email]],
			...(this.lastAction && {
				[this.referrerFeedback.key]: [
					referrerFeedbackValue ?? '',
					this.lastAction.response?.status !== CHECKLIST_STATUS_CODE.REJECTED ? Validators.required : '',
				],
			}),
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
