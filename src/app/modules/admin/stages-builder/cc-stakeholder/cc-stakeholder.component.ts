import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { FormGroup, Validators } from '@angular/forms';
import { UsersService } from '@modules/admin/users/services/users.service';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { CC_STAKEHOLDERS_DROPDOWN_KEY, CC_STAKEHOLDERS_KEY } from '@shared/constants/stages';
import { STAKEHOLDERS_USERS_TYPES } from '@shared/constants/users';
import { DynamicInput, Option } from '@shared/models/dynamic-input.model';
import { StagesBuilderService } from '../stages-builder.service';
import { CheckListItem, Stage } from '@shared/models/stages.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ADMIN_ROLES } from '@shared/constants/roles';

@Component({
	selector: 'hyr-cc-stakeholder',
	templateUrl: './cc-stakeholder.component.html',
	styleUrls: ['./cc-stakeholder.component.scss'],
})
export class CcStakeholderComponent implements OnInit, OnChanges {
	@Input() formGroup = new FormGroup({});
	@Input() itemDetails: Stage | CheckListItem | null = null;
	@Input() hideStakeholderCheckbox = false;
	@Input() isDropdownWithFullWidth = false;
	@Input() hideMainHint = false;
	@Input() showStakeholderDropdown = false;
	isCcStakeholderDropdownVisible = false;

	keyReference = 0;
	ccStakeholders!: DynamicInput;
	ccStakeholdersDropdown!: DynamicInput;

	constructor(
		private userService: UsersService,
		private currentUserService: CurrentUserService,
		private stageBuilderService: StagesBuilderService,
	) {}

	ngOnInit(): void {
		this.initializeCcStakeholderCheckbox();
		this.initializeCcStakeholderDropdown({});
		this.updatePermissionForStakeholdersDropdown({ firstTimeLoad: true });
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes.itemDetails?.currentValue) {
			this.initializeCcStakeholderCheckbox();
			this.initializeCcStakeholderDropdown({ emails: this.itemDetails?.cc_stakeholders_emails });
			this.updatePermissionForStakeholdersDropdown({ firstTimeLoad: true });
		}
	}

	updatePermissionForStakeholdersDropdown({ firstTimeLoad }: { firstTimeLoad: boolean }): void {
		const hasPermission =
			this.showStakeholderDropdown ||
			this.currentUserService.isSuperAdmin() ||
			this.currentUserService.hasPermission(ADMIN_ROLES.STAGE_BUILDER_MANAGE_CC_STAKEHOLDER);
		this.isCcStakeholderDropdownVisible =
			(hasPermission &&
				(firstTimeLoad
					? !!(this.itemDetails as Stage)?.cc_stakeholders
					: this.formGroup.value?.cc_stakeholders)) ||
			this.hideStakeholderCheckbox;
	}

	initializeCcStakeholderCheckbox(): void {
		const ccStakeholdersValue = !!this.itemDetails?.cc_stakeholders;
		this.ccStakeholders = {
			key: CC_STAKEHOLDERS_KEY,
			value: !!(this.itemDetails as Stage)?.cc_stakeholders,
			label: 'settings.stages_builder.cc_stakeholders',
			type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
			config: {
				hideTopLabel: true,
				...(!this.hideMainHint && { mainHint: 'settings.stages_builder.notifying' }),
			},
		};
		this.formGroup?.get(CC_STAKEHOLDERS_KEY)?.patchValue(ccStakeholdersValue);
	}

	initializeCcStakeholderDropdown({ emails = [] }: { emails?: string[] }): void {
		//prepare Email options for the dropdown
		const options: Option[] =
			emails?.map(email => {
				return { _id: email, option: email };
			}) || [];
		const stakeholdersValue = this.itemDetails
			? this.stageBuilderService.combineStakeholders(this.itemDetails)
			: [];
		this.ccStakeholdersDropdown = {
			key: CC_STAKEHOLDERS_DROPDOWN_KEY,
			label: 'settings.stages_builder.notifying',
			answer: stakeholdersValue.length
				? stakeholdersValue
				: this.hideStakeholderCheckbox
				? []
				: [
						STAKEHOLDERS_USERS_TYPES.HIRING_MANAGER,
						STAKEHOLDERS_USERS_TYPES.RECRUITER,
						STAKEHOLDERS_USERS_TYPES.OFFICER,
				  ],
			config: { hideTopLabel: !this.hideMainHint, multiple: true, addTag: this.userService.validateEmail },
			type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
			options: [
				{ _id: STAKEHOLDERS_USERS_TYPES.HIRING_MANAGER, option: 'talent_acquisition.hiring_manager' },
				{ _id: STAKEHOLDERS_USERS_TYPES.RECRUITER, option: 'talent_acquisition.recruiter' },
				{ _id: STAKEHOLDERS_USERS_TYPES.OFFICER, option: 'talent_acquisition.onboarding_officer' },
				...options,
			],
			validations: {
				exists: !!(this.itemDetails?.cc_stakeholders && !this.hideStakeholderCheckbox),
			},
		};
	}

	stakeholderCheckboxUpdated({ checked }: { checked: boolean }): void {
		//update validation on stakeholder dropdown
		if (this.ccStakeholdersDropdown.validations) {
			this.ccStakeholdersDropdown.validations.exists = checked;
			this.keyReference = Math.random();
			const stakeholderDropdownFormControl = this.formGroup.controls?.[CC_STAKEHOLDERS_DROPDOWN_KEY];
			stakeholderDropdownFormControl?.setValidators(checked ? Validators.required : null);
			stakeholderDropdownFormControl?.updateValueAndValidity();
			this.updatePermissionForStakeholdersDropdown({ firstTimeLoad: false });
		}
	}
}
