import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { FormArray, FormGroup } from '@angular/forms';
import { COMPOSITE } from '@shared/constants/inputs';
import { ChecklistAction, ChecklistResponse } from '@shared/models/checklist.mode';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { Profile } from '@shared/models/profile.model';
import { RegistrationFormStep, Schema } from '@shared/models/registration-form.model';
import { CheckListItem } from '@shared/models/stages.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';

@Component({
	selector: 'hyr-additional-inputs-checklist-item-form',
	templateUrl: './additional-inputs-item-form.component.html',
	styleUrls: ['./additional-inputs-item-form.component.scss'],
})
export class AdditionalInputsItemFormComponent implements OnInit, OnDestroy {
	@Input() formGroup!: FormGroup;
	@Input() editableMode?: boolean;
	@Input() enabledChecklistItem!: boolean;
	@Input() item!: CheckListItem;
	@Input() itemValue?: ChecklistResponse;
	@Input() lastAction?: ChecklistAction;
	profile: {} | Profile = {};
	schema!: Schema;
	RegistrationFormStep!: RegistrationFormStep;
	sectionFormArray = new FormArray([]);
	websiteSettings!: WebsiteSettings;

	constructor(private websiteSettingsService: WebsiteSettingsService) {}

	ngOnInit(): void {
		this.initializeProfile();
		this.initializeRegistrationFormStep();
		this.getWebsiteSettings();
		this.formGroup.addControl('additional_data', new FormArray([]));
	}

	initializeProfile(): void {
		this.profile = { additional_data: this.lastAction?.additional_data };
	}

	getWebsiteSettings(): void {
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
	}

	initializeRegistrationFormStep(): void {
		const compositeField: DynamicInput = {
			_id: COMPOSITE,
			key: 'additional_data',
			type: COMPOSITE,
			label: this.item.input_definition?.label || '',
			children: this.item.additional_inputs || [],
			multiple: true,
		};
		this.schema = {
			title: 'job_seeker.education',
			section: '',
			fields: [compositeField],
			apiCallKey: '',
			editModalButtonType: 'section',
		};
		this.RegistrationFormStep = {
			order: 0,
			steps_count: 0,
			sections: [this.schema],
		};
	}

	get inputsFormArray(): FormArray {
		return this.formGroup.controls.additional_data as FormArray;
	}

	ngOnDestroy(): void {
		this.formGroup?.removeControl('additional_data');
	}
}
