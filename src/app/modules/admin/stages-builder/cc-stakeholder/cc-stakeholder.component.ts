import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { UsersService } from '@modules/admin/users/services/users.service';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { STAKEHOLDERS_USERS_TYPES } from '@shared/constants/users';
import { DynamicInput, Option } from '@shared/models/dynamic-input.model';

@Component({
	selector: 'hyr-cc-stakeholder',
	templateUrl: './cc-stakeholder.component.html',
	styleUrls: ['./cc-stakeholder.component.scss'],
})
export class CcStakeholderComponent implements OnChanges {
	@Input() formGroup = new FormGroup({});
	@Input() stakeholderEmails: string[] = [];
	@Input() hideStakeholderCheckbox = false;

	keyReference = 0;
	ccStakeholders: DynamicInput = {
		key: 'cc_stakeholders',
		label: 'settings.stages_builder.cc_stakeholders',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
			mainHint: 'settings.stages_builder.cc_stakeholders_hint',
		},
	};
	ccStakeholdersDropdown!: DynamicInput;

	constructor(private userService: UsersService) {
		this.initializeCcStakeholderDropdown({});
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes.stakeholderEmails?.currentValue) {
			this.initializeCcStakeholderDropdown({ emails: this.stakeholderEmails });
		}
	}

	initializeCcStakeholderDropdown({ emails = [] }: { emails?: string[] }): void {
		//prepare Email options for the dropdown
		const options: Option[] =
			emails?.map(email => {
				return { _id: email, option: email };
			}) || [];

		this.ccStakeholdersDropdown = {
			key: 'cc_stakeholders_dropdown',
			label: '',
			config: { hideTopLabel: true, multiple: true, addTag: this.userService.validateEmail },
			type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
			options: [
				{ _id: STAKEHOLDERS_USERS_TYPES.HIRING_MANAGER, option: 'talent_acquisition.hiring_manager' },
				{ _id: STAKEHOLDERS_USERS_TYPES.RECRUITER, option: 'talent_acquisition.recruiter' },
				{ _id: STAKEHOLDERS_USERS_TYPES.OFFICER, option: 'talent_acquisition.onboarding_officer' },
				...options,
			],
		};
	}

	test(): void {
		this.ccStakeholdersDropdown = { ...this.ccStakeholdersDropdown, options: [] };
	}
}
