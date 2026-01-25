import { Component, Input, OnChanges } from '@angular/core';
import { FormArray, FormControl, FormGroup, Validators } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { DROPDOWN_VALUES, DROPDOWN_VALUES_SECTION_TYPES, INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { LanguageWithLevel } from '@shared/models/job-template.model';
@Component({
	selector: 'hyr-job-post-languages-known-form',
	templateUrl: './job-post-languages-known-form.component.html',
	styleUrls: ['./job-post-languages-known-form.component.scss'],
})
export class JobPostLanguagesKnownFormComponent implements OnChanges {
	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() languagesKnownData?: LanguageWithLevel[];
	@Input() isDisabled = false;
	@Input() showLanguagesVisible = true;
	languagesKnownFormArray: FormArray = new FormArray([]);
	isLanguagesVisible: DynamicInput = {
		key: 'isLanguagesVisible',
		label: 'man_power_plan.visibility',
		value: true,
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			isSwitch: true,
			hideTopLabel: true,
		},
	};
	language: DynamicInput = {
		key: 'language',
		label: 'man_power_plan.language_v1',
		placeholder: 'others.select',
		type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
		dropdown_values_key: DROPDOWN_VALUES.LANGUAGES,
		dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
		config: {
			withDeleted: true,
			isSearchable: true,
		},
		validations: {
			exists: true,
		},
	};

	level: DynamicInput = {
		key: 'level',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		label: 'job_seeker.experience_level',
		placeholder: 'others.select',
		options: [
			{ _id: 'beginner', option: 'fields_list.beginner' },
			{ _id: 'intermediate', option: 'fields_list.intermediate' },
			{ _id: 'expert', option: 'fields_list.expert' },
		],
		validations: {
			exists: true,
		},
	};

	constructor(public modalService: NgbModal, private translateService: TranslateService) {}

	ngOnChanges(): void {
		this.handelLanguagesKnownControl();
	}

	handelLanguagesKnownControl(): void {
		const languagesKnownControl = this.formGroup.controls?.languagesKnown as FormArray;
		if (languagesKnownControl) {
			this.formGroup.removeControl('languagesKnown');
		}
		this.languagesKnownFormArray = new FormArray([]);
		this.formGroup.addControl('languagesKnown', this.languagesKnownFormArray);
		this.languagesKnownData?.forEach(() => {
			this.addNewLanguagesKnownForm();
		});
		this.language = {
			...this.language,
			config: {
				...this.language.config,
				currentOption: this.languagesKnownData?.map(({ _id, job_post }) => ({
					_id,
					option: job_post,
				})),
			},
		};
	}

	addNewLanguagesKnownForm(): void {
		const formArrayControls = {
			[this.language.key]: new FormControl('', Validators.required),
			[this.level.key]: new FormControl('', Validators.required),
		};
		this.languagesKnownFormArray.push(new FormGroup(formArrayControls));
	}

	removeLanguagesKnownForm({ targetIndex }: { targetIndex: number }): void {
		const modal = this.modalService.open(ModalComponent, { centered: true });
		modal.componentInstance.body = this.translateService.instant('man_power_plan.remove_language_confirmation');
		modal.componentInstance.header = this.translateService.instant('settings.dropdown_values.delete');
		modal.result.then(() => {
			this.languagesKnownFormArray.removeAt(targetIndex);
			this.languagesKnownData = this.languagesKnownData?.filter((_, index) => index !== targetIndex);
		});
	}
}
