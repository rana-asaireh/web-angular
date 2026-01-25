import { Injectable } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { ADMIN_ROLES } from '@shared/constants/roles';
import {
	BCC_STAKEHOLDERS_DROPDOWN_KEY,
	BCC_STAKEHOLDERS_KEY,
	CC_STAKEHOLDERS_DROPDOWN_KEY,
	CC_STAKEHOLDERS_KEY,
} from '@shared/constants/stages';
import { STAKEHOLDERS_USERS_TYPES } from '@shared/constants/users';
import { DynamicInput, Option } from '@shared/models/dynamic-input.model';
import { CheckListItem, Stage } from '@shared/models/stages.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { StagesBuilderService } from '../../../../admin/stages-builder/stages-builder.service';
import { UsersService } from '@modules/admin/users/services/users.service';

@Injectable({
	providedIn: 'root',
})
export class StakeholdersService {
	constructor(
		private currentUserService: CurrentUserService,
		private stageBuilderService: StagesBuilderService,
		private userService: UsersService,
	) {}

	initializeCcStakeholderCheckbox({
		ccStakeholderValue,
		formGroup,
		showMainHint,
	}: {
		ccStakeholderValue: boolean;
		formGroup: FormGroup;
		showMainHint: boolean;
	}): DynamicInput {
		formGroup?.get(CC_STAKEHOLDERS_KEY)?.patchValue(ccStakeholderValue);
		return {
			key: CC_STAKEHOLDERS_KEY,
			value: ccStakeholderValue,
			label: 'settings.stages_builder.cc_stakeholders',
			type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
			config: {
				hideTopLabel: true,
				...(showMainHint && { mainHint: 'settings.stages_builder.cc_stakeholder_hint' }),
				removeControllerOnDestroy: true,
			},
		};
	}

	initializeCcStakeholderDropdown({
		itemDetails,
		showStakeholderCheckbox,
		canAddEmail,
		showOfficerOption,
		stakeHoldersControlValue,
	}: {
		itemDetails: Stage | CheckListItem | null;
		showStakeholderCheckbox: boolean;
		canAddEmail: boolean;
		showOfficerOption: boolean;
		stakeHoldersControlValue?: string[];
	}): DynamicInput {
		return {
			key: CC_STAKEHOLDERS_DROPDOWN_KEY,
			label: canAddEmail
				? 'settings.stages_builder.select_or_type_new_mail'
				: 'settings.stages_builder.notifying',
			answer: this.initializeStakeholdersValue({
				itemDetails,
				showStakeholderCheckbox,
				stakeHoldersControlValue,
				isOfficerAllowed: showOfficerOption,
			}),
			config: {
				multiple: true,
				addTag: canAddEmail ? this.userService.validateEmail : false,
				customTagHint: 'settings.stages_builder.press_enter_to_add_email',
				removeControllerOnDestroy: true,
			},
			type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
			options: this.generateStakeholdersDropdownOptions({
				emails: itemDetails?.cc_stakeholders_emails || [],
				showOfficerOption,
			}),
			validations: {
				exists: !!(itemDetails?.cc_stakeholders && showStakeholderCheckbox),
			},
		};
	}

	initializeBccStakeholderCheckbox({
		bccStakeholderValue,
		formGroup,
		showMainHint,
	}: {
		bccStakeholderValue: boolean;
		formGroup: FormGroup;
		showMainHint: boolean;
	}): DynamicInput {
		formGroup?.get(BCC_STAKEHOLDERS_KEY)?.patchValue(bccStakeholderValue);
		return {
			key: BCC_STAKEHOLDERS_KEY,
			value: bccStakeholderValue,
			label: 'settings.stages_builder.bcc_stakeholders',
			type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
			config: {
				hideTopLabel: true,
				...(showMainHint && { mainHint: 'settings.stages_builder.cc_stakeholder_hint' }),
				removeControllerOnDestroy: true,
			},
		};
	}

	initializeBccStakeholderDropdown({
		itemDetails,
		showStakeholderCheckbox,
		canAddEmail,
		showOfficerOption,
		bccStakeholderControlValue,
	}: {
		itemDetails: Stage | CheckListItem | null;
		showStakeholderCheckbox: boolean;
		canAddEmail: boolean;
		showOfficerOption: boolean;
		bccStakeholderControlValue?: string[];
	}): DynamicInput {
		return {
			key: BCC_STAKEHOLDERS_DROPDOWN_KEY,
			label: canAddEmail
				? 'settings.stages_builder.select_or_type_new_mail'
				: 'settings.stages_builder.notifying',
			answer: this.initializeBccStakeholdersValue({
				itemDetails,
				showStakeholderCheckbox,
				bccStakeholderControlValue,
				isOfficerAllowed: showOfficerOption,
			}),
			config: {
				multiple: true,
				addTag: canAddEmail ? this.userService.validateEmail : false,
				customTagHint: 'settings.stages_builder.press_enter_to_add_email',
				removeControllerOnDestroy: true,
			},
			type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
			options: this.generateStakeholdersDropdownOptions({
				emails: itemDetails?.bcc_stakeholders_emails || [],
				showOfficerOption,
			}),
			validations: {
				exists: !!(itemDetails?.bcc_stakeholders && showStakeholderCheckbox),
			},
		};
	}

	generateStakeholdersDropdownOptions({
		emails,
		showOfficerOption,
	}: {
		emails: string[];
		showOfficerOption: boolean;
	}): Option[] {
		//prepare Email options for the dropdown
		const selectedEmailsoptions: Option[] =
			emails?.map(email => {
				return { _id: email, option: email };
			}) || [];
		return [
			{ _id: STAKEHOLDERS_USERS_TYPES.HIRING_MANAGER, option: 'talent_acquisition.hiring_manager' },
			{ _id: STAKEHOLDERS_USERS_TYPES.RECRUITER, option: 'talent_acquisition.recruiter' },
			...(showOfficerOption
				? [{ _id: STAKEHOLDERS_USERS_TYPES.OFFICER, option: 'talent_acquisition.onboarding_officer' }]
				: []),
			...selectedEmailsoptions,
		];
	}

	initializeStakeholdersValue({
		showStakeholderCheckbox,
		itemDetails,
		stakeHoldersControlValue,
		isOfficerAllowed = true,
	}: {
		itemDetails: Stage | CheckListItem | null;
		showStakeholderCheckbox: boolean;
		stakeHoldersControlValue?: string[];
		isOfficerAllowed?: boolean;
	}): string[] {
		const stakeholdersValue = itemDetails ? this.stageBuilderService.combineStakeholders(itemDetails) : [];
		return (stakeHoldersControlValue
			? stakeHoldersControlValue
			: stakeholdersValue.length
			? stakeholdersValue
			: !showStakeholderCheckbox
			? []
			: [
					STAKEHOLDERS_USERS_TYPES.HIRING_MANAGER,
					STAKEHOLDERS_USERS_TYPES.RECRUITER,
					STAKEHOLDERS_USERS_TYPES.OFFICER,
			  ]
		).filter(stakeholder => isOfficerAllowed || stakeholder !== STAKEHOLDERS_USERS_TYPES.OFFICER);
	}

	initializeBccStakeholdersValue({
		showStakeholderCheckbox,
		itemDetails,
		bccStakeholderControlValue,
		isOfficerAllowed,
	}: {
		itemDetails: Stage | CheckListItem | null;
		showStakeholderCheckbox: boolean;
		bccStakeholderControlValue?: string[];
		isOfficerAllowed?: boolean;
	}): string[] {
		const stakeholdersValue = itemDetails ? this.stageBuilderService.combineBccStakeholders(itemDetails) : [];
		return (bccStakeholderControlValue
			? bccStakeholderControlValue
			: stakeholdersValue.length
			? stakeholdersValue
			: !showStakeholderCheckbox
			? []
			: [
					STAKEHOLDERS_USERS_TYPES.HIRING_MANAGER,
					STAKEHOLDERS_USERS_TYPES.RECRUITER,
					STAKEHOLDERS_USERS_TYPES.OFFICER,
			  ]
		).filter(stakeholder => isOfficerAllowed && stakeholder !== STAKEHOLDERS_USERS_TYPES.OFFICER);
	}

	updatePermissionForStakeholdersDropdown({
		ccStakeHolder,
		showStakeholderDropdown,
		showStakeholderCheckbox,
	}: {
		ccStakeHolder: boolean;
		showStakeholderDropdown: boolean;
		showStakeholderCheckbox: boolean;
	}): boolean {
		const hasPermission =
			showStakeholderDropdown ||
			this.currentUserService.isSuperAdmin() ||
			this.currentUserService.hasPermission(ADMIN_ROLES.STAGE_BUILDER_MANAGE_CC_STAKEHOLDER);
		return (hasPermission && ccStakeHolder) || !showStakeholderCheckbox;
	}

	updatePermissionForBccStakeholdersDropdown({
		ccStakeHolder,
		showStakeholderDropdown,
		showStakeholderCheckbox,
	}: {
		ccStakeHolder: boolean;
		showStakeholderDropdown: boolean;
		showStakeholderCheckbox: boolean;
	}): boolean {
		const hasPermission =
			showStakeholderDropdown ||
			this.currentUserService.isSuperAdmin() ||
			this.currentUserService.hasPermission(ADMIN_ROLES.STAGE_BUILDER_MANAGE_BCC_STAKEHOLDER);
		return (hasPermission && ccStakeHolder) || !showStakeholderCheckbox;
	}

	prepareDataForSubmission({ formValue }: { formValue: any }): any {
		return formValue?.cc_stakeholders || formValue?.bcc_stakeholders
			? { ...formValue, ...this.stageBuilderService.splitStakeholdersEmailsAndRoles(formValue) }
			: formValue;
	}
}
