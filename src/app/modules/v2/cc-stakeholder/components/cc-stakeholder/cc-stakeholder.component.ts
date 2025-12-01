import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { FormGroup, Validators } from '@angular/forms';
import { CC_STAKEHOLDERS_DROPDOWN_KEY, CC_STAKEHOLDERS_KEY } from '@shared/constants/stages';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { CheckListItem, Stage } from '@shared/models/stages.model';
import { StakeholdersService } from './stakeholders.service';

@Component({
	selector: 'hyr-cc-stakeholder',
	templateUrl: './cc-stakeholder.component.html',
	styleUrls: ['./cc-stakeholder.component.scss'],
})
export class CcStakeholderComponent implements OnInit, OnChanges {
	@Input() formGroup = new FormGroup({});
	@Input() itemDetails: Stage | CheckListItem | null = null;
	@Input() showStakeholderCheckbox = true;
	@Input() showStakeholderMainTitle = false;
	@Input() canAddEmail = false;
	@Input() isDropdownWithFullWidth = false;
	@Input() showMainHint = true;
	@Input() showStakeholderDropdown = false;
	@Input() showOfficerOption = true;
	isCcStakeholderDropdownVisible = false;

	keyReference = 0;
	ccStakeholders!: DynamicInput;
	ccStakeholdersDropdown!: DynamicInput;

	constructor(private stakeholderService: StakeholdersService) {}

	ngOnInit(): void {
		this.initializeCcStakeholderCheckbox();
		this.initializeCcStakeholderDropdown();
		this.updatePermissionForStakeholdersDropdown({ firstTimeLoad: true });
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes.itemDetails?.currentValue || changes?.showOfficerOption) {
			this.initializeCcStakeholderCheckbox();
			this.initializeCcStakeholderDropdown();
			this.updatePermissionForStakeholdersDropdown({ firstTimeLoad: false });
		}
	}

	updatePermissionForStakeholdersDropdown({ firstTimeLoad }: { firstTimeLoad: boolean }): void {
		this.isCcStakeholderDropdownVisible = this.stakeholderService.updatePermissionForStakeholdersDropdown({
			ccStakeHolder: firstTimeLoad
				? !!this.itemDetails?.cc_stakeholders
				: !!this.formGroup.value?.cc_stakeholders,
			showStakeholderCheckbox: this.showStakeholderCheckbox,
			showStakeholderDropdown: this.showStakeholderDropdown,
		});
	}

	initializeCcStakeholderCheckbox(): void {
		const currentCCstakeHolderValue = this.formGroup?.value?.[CC_STAKEHOLDERS_KEY];
		this.ccStakeholders = this.stakeholderService.initializeCcStakeholderCheckbox({
			ccStakeholderValue: [false, true].includes(currentCCstakeHolderValue)
				? currentCCstakeHolderValue
				: !!this.itemDetails?.cc_stakeholders,
			formGroup: this.formGroup,
			showMainHint: this.showMainHint,
		});
	}

	initializeCcStakeholderDropdown(): void {
		this.ccStakeholdersDropdown = this.stakeholderService.initializeCcStakeholderDropdown({
			itemDetails: this.itemDetails,
			showStakeholderCheckbox: this.showStakeholderCheckbox,
			canAddEmail: this.canAddEmail,
			showOfficerOption: this.showOfficerOption,
			stakeHoldersControlValue: this.formGroup.value?.[CC_STAKEHOLDERS_DROPDOWN_KEY],
		});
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
