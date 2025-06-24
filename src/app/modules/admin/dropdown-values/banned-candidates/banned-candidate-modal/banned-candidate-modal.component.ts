import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { getTomorrowDate, yearMonthDay } from '@shared/utilities/dates';
import { BannedCandidatePayload } from '../banned-candidate.model';

@Component({
	selector: 'hyr-banned-candidate-modal',
	templateUrl: './banned-candidate-modal.component.html',
	styleUrls: ['./banned-candidate-modal.component.scss'],
})
export class BannedCandidateModalComponent implements OnInit {
	@Input() loading = false;
	@Input() candidate: BannedCandidatePayload | undefined;
	@Output() formSubmitted = new EventEmitter<BannedCandidatePayload>();
	form: FormGroup = new FormGroup({});
	candidateIdInput!: DynamicInput;
	banEndDateInput!: DynamicInput;
	banReasonInput!: DynamicInput;
	modalSchema!: ModalWrapper;

	ngOnInit(): void {
		this.initializeModalSchema();
		this.initializeInputs();
	}

	initializeModalSchema() {
		this.modalSchema = {
			scrollable: false,
			title: this.candidate ? 'others.edit_banned_candidate' : 'others.add_banned_candidate',
			submitLabel: this.candidate ? 'others.save' : 'others.add_now',
		};
	}

	private initializeInputs(): void {
		const { candidate_id = '', end_date, reason = '' } = this.candidate || {};

		this.candidateIdInput = {
			key: 'candidate_id',
			label: 'others.candidate_id',
			type: INPUT_BUILDER_TYPES.TEXT_INPUT,
			answer: [candidate_id],
			validations: { exists: true },
		};
		this.banEndDateInput = {
			key: 'end_date',
			label: 'others.ban_end_date',
			type: INPUT_BUILDER_TYPES.DATE,
			answer: end_date ? [end_date] : undefined,
			config: {
				clearable: true,
			},
			validations: {
				min: getTomorrowDate(),
			},
		};
		this.banReasonInput = {
			key: 'reason',
			label: 'others.ban_reason',
			type: INPUT_BUILDER_TYPES.FREE_TEXT,
			answer: [reason],
			validations: { exists: true, min: 10 },
		};
	}

	onSubmit(): void {
		this.form.markAllAsTouched();
		if (this.form.invalid) {
			return;
		}
		const { end_date, candidate_id, reason } = this.form.getRawValue();

		this.formSubmitted.emit({
			candidate_id,
			reason,
			...(end_date ? { end_date: yearMonthDay(end_date) } : {}),
		});
	}
}
