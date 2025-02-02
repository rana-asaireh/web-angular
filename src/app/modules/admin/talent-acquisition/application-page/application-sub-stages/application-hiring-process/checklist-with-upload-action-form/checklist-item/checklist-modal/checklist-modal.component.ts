import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { Component, Input, OnInit } from '@angular/core';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { CheckListItem } from '@shared/models/stages.model';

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
	constructor(public modal: NgbActiveModal) {}

	ngOnInit(): void {
		this.initializeModalSchema();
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
	submit(): void {
		this.formGroup.markAllAsTouched();
		if (this.formGroup.valid) {
			this.modal.close(this.formGroup.value);
		}
	}
}
