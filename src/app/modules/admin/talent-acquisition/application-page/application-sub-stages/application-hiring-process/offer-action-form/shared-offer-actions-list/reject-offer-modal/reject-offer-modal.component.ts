import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { TextArea } from '@shared/components/form-inputs/components/textarea/textarea';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';

@Component({
	selector: 'hyr-reject-offer-modal',
	templateUrl: './reject-offer-modal.component.html',
	styleUrls: ['./reject-offer-modal.component.scss'],
})
export class RejectOfferModalComponent implements OnInit {
	constructor(private inputsGenerator: InputsGeneratorService) {}

	@Output() confirmReject = new EventEmitter<any>();
	@Output() closeModal = new EventEmitter<any>();
	formGroup = new FormGroup({});
	rejectReason: InputBase<string> = new TextArea({
		key: 'rejectReason',
		label: 'talent_acquisition.reject_reason',
		config: {
			rows: 5,
		},
		validation: {
			min: 10,
			required: true,
		},
	});

	ngOnInit(): void {
		this.formGroup.addControl('rejectReason', this.inputsGenerator.generateFormControl(this.rejectReason));
	}
}
