import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { Component, Input, OnInit } from '@angular/core';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { CheckListItem } from '@shared/models/stages.model';
import { StagesBuilderService } from '@modules/admin/stages-builder/stages-builder.service';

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
	constructor(public modal: NgbActiveModal, private stageBuilderService: StagesBuilderService) {}

	ngOnInit(): void {
		this.initializeModalSchema();
		this.checkIfCanShowStakeholdersInputs();
		console.log(this.checklistItem);
	}

	checkIfCanShowStakeholdersInputs(): void {
		// this.canShowStakeHolders=this.checklistItem.cc_stakeholders && (!this.isAccept || (this.isAccept && this.checklistItem.current_approver))
	}

	initializeModalSchema(): void {
		this.modalSchema = {
			title: this.isAccept
				? 'talent_acquisition.document_confirmation_approve_message'
				: 'talent_acquisition.document_confirmation_message_rejection',
			type: this.isAccept ? 'submit' : 'danger',
			submitLabel: 'others.ok',
		};
	}

	prepareDataForSubmission(): any {
		const formValue = this.formGroup.value;
		return formValue.cc_stakeholders
			? { ...formValue, ...this.stageBuilderService.splitStakeholdersEmailsAndRoles(formValue) }
			: formValue;
	}

	submit(): void {
		this.formGroup.markAllAsTouched();
		if (this.formGroup.valid) {
			this.modal.close(this.prepareDataForSubmission());
		}
	}
}
