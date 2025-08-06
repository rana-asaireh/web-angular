import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { FormGroup, Validators } from '@angular/forms';
import { BCC_STAKEHOLDERS_DROPDOWN_KEY } from '@shared/constants/stages';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { CheckListItem, Stage } from '@shared/models/stages.model';
import { StakeholdersService } from '../cc-stakeholder/stakeholders.service';

@Component({
	selector: 'hyr-bcc-stakeholder',
	templateUrl: './bcc-stakeholder.component.html',
	styleUrls: ['./bcc-stakeholder.component.scss'],
})
export class BccStakeholderComponent implements OnInit, OnChanges {
	@Input() formGroup = new FormGroup({});
	@Input() itemDetails: Stage | CheckListItem | null = null;
	@Input() showStakeholderCheckbox = true;
	@Input() showStakeholderMainTitle = false;
	@Input() canAddEmail = false;
	@Input() isDropdownWithFullWidth = false;
	@Input() showMainHint = true;
	@Input() showStakeholderDropdown = false;
	isCcStakeholderDropdownVisible = false;

	keyReference = 0;
	bccStakeholders!: DynamicInput;
	bccStakeholdersDropdown!: DynamicInput;

	constructor(private stakeholderService: StakeholdersService) {}

	ngOnInit(): void {
		this.updatePermissionForBccStakeholdersDropdown({ firstTimeLoad: true });
		this.initializeBccStakeholderCheckbox();
		this.initializeBccStakeholderDropdown();
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes.itemDetails?.currentValue) {
			this.updatePermissionForBccStakeholdersDropdown({ firstTimeLoad: true });
			this.initializeBccStakeholderCheckbox();
			this.initializeBccStakeholderDropdown();
		}
	}

	updatePermissionForBccStakeholdersDropdown({ firstTimeLoad }: { firstTimeLoad: boolean }): void {
		this.isCcStakeholderDropdownVisible = this.stakeholderService.updatePermissionForBccStakeholdersDropdown({
			ccStakeHolder: firstTimeLoad
				? !!this.itemDetails?.bcc_stakeholders
				: !!this.formGroup.value?.bcc_stakeholders,
			showStakeholderCheckbox: this.showStakeholderCheckbox,
			showStakeholderDropdown: this.showStakeholderDropdown,
		});
	}

	initializeBccStakeholderCheckbox(): void {
		this.bccStakeholders = this.stakeholderService.initializeBccStakeholderCheckbox({
			bccStakeholderValue: !!this.itemDetails?.bcc_stakeholders,
			formGroup: this.formGroup,
			showMainHint: this.showMainHint,
		});
	}

	initializeBccStakeholderDropdown(): void {
		this.bccStakeholdersDropdown = this.stakeholderService.initializeBccStakeholderDropdown({
			itemDetails: this.itemDetails,
			showStakeholderCheckbox: this.showStakeholderCheckbox,
			showStakeholderDropdown: this.isCcStakeholderDropdownVisible,
			canAddEmail: this.canAddEmail,
		});
	}

	stakeholderCheckboxUpdated({ checked }: { checked: boolean }): void {
		//update validation on stakeholder dropdown
		if (this.bccStakeholdersDropdown.validations) {
			this.bccStakeholdersDropdown.validations.exists = checked;
			this.keyReference = Math.random();
			const stakeholderDropdownFormControl = this.formGroup.controls?.[BCC_STAKEHOLDERS_DROPDOWN_KEY];
			stakeholderDropdownFormControl?.setValidators(checked ? Validators.required : null);
			stakeholderDropdownFormControl?.updateValueAndValidity();
			this.updatePermissionForBccStakeholdersDropdown({ firstTimeLoad: false });
		}
	}
}
