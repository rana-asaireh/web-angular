import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { Component, Input, OnInit } from '@angular/core';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { CheckListItem } from '@shared/models/stages.model';
import { CHECKLIST_STATUS_CODE } from '@shared/constants/stages';
import { StakeholdersService } from '@modules/v2/cc-stakeholder/components/cc-stakeholder/stakeholders.service';

@Component({
	selector: 'hyr-checklist-item-rejection-modal',
	templateUrl: './checklist-modal.component.html',
	styleUrls: ['./checklist-modal.component.scss'],
})
export class ChecklistModalComponent implements OnInit {
	@Input() isAccept = false;
	@Input() checklistItem!: CheckListItem;
	formGroup: FormGroup = new FormGroup({});
	modalSchema!: ModalWrapper;
	canShowStakeHolders = false;
	canShowBccStakeHolders = false;
	bodyMessage = '';
	rejectionReason: DynamicInput = {
		key: 'reason',
		label: '',
		type: INPUT_BUILDER_TYPES.FREE_TEXT,
		placeholder: 'talent_acquisition.rejection_reason_placeholder',
		validations: {
			exists: true,
			min: 10,
		},
		config: {
			hideTopLabel: true,
		},
	};
	constructor(public modal: NgbActiveModal, private stakeholderService: StakeholdersService) {}

	ngOnInit(): void {
		this.initializeModalSchema();
		this.checkIfCanShowStakeholdersInputs();
	}

	checkIfCanShowStakeholdersInputs(): void {
		const isLastApprover =
			this.checklistItem?.can_confirm?.filter(level =>
				[CHECKLIST_STATUS_CODE.PENDING, CHECKLIST_STATUS_CODE.WAITING]?.includes(level.approved),
			)?.length === 1;
		const isCanShowStakeholderCheckbox = !this.isAccept || (this.isAccept && isLastApprover);
		this.canShowStakeHolders = this.checklistItem?.cc_stakeholders && isCanShowStakeholderCheckbox;
		this.canShowBccStakeHolders = this.checklistItem?.bcc_stakeholders && isCanShowStakeholderCheckbox;
	}

	initializeModalSchema(): void {
		this.modalSchema = {
			title: this.isAccept ? 'talent_acquisition.approve' : 'talent_acquisition.reason_for_rejection',
			submitLabel: 'others.submit',
			scrollable: false,
		};
		this.bodyMessage = this.isAccept
			? 'talent_acquisition.item_confirmation_approve_message'
			: 'talent_acquisition.item_confirmation_message_rejection';
	}

	submit(): void {
		this.formGroup.markAllAsTouched();
		if (this.formGroup.valid) {
			this.modal.close(this.stakeholderService.prepareDataForSubmission({ formValue: this.formGroup.value }));
		}
	}
}
