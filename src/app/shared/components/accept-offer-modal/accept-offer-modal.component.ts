import { Component, Input, OnInit } from '@angular/core';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { INPUT_BUILDER_TYPES } from '@shared/constants';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { generateDateObject, yearMonthDay } from '@shared/utilities/dates';

@Component({
	selector: 'hyr-accept-offer-modal',
	templateUrl: './accept-offer-modal.component.html',
	styleUrls: ['./accept-offer-modal.component.scss'],
})
export class AcceptOfferModalComponent implements OnInit {
	@Input() isJoiningDateShows = true;
	formGroup: FormGroup = new FormGroup({});
	constructor(public activeModal: NgbActiveModal) {}
	reason: DynamicInput = {
		key: 'reason',
		placeholder: 'talent_acquisition.approve_comment',
		label: 'talent_acquisition.approve_comment',
		type: INPUT_BUILDER_TYPES.FREE_TEXT,
		options: [],
	};
	joiningDate: DynamicInput = {
		key: 'joining_date',
		label: 'talent_acquisition.joining_date',
		type: INPUT_BUILDER_TYPES.DATE,
		validations: {
			min: generateDateObject(new Date()),
		},
	};
	signatureImage: DynamicInput = {
		key: 'signature_image',
		placeholder: 'talent_acquisition.signature_image',
		label: 'talent_acquisition.signature_image',
		config: {
			hideTopLabel: true,
			accept: 'image/*',
			showPreviewContainer: true,
		},
		type: INPUT_BUILDER_TYPES.UPLOAD,
	};

	ngOnInit(): void {}

	submit(): void {
		this.formGroup.value.joining_date = yearMonthDay(this.formGroup.value.joining_date);
		if (this.formGroup.value.signature_image) {
			this.formGroup.value.pad_signature = '';
		}
		this.activeModal.close(this.formGroup.value);
	}
}
