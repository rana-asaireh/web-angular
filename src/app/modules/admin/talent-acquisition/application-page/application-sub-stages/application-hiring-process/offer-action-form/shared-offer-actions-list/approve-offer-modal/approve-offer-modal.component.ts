import { Component, OnInit } from '@angular/core';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { FormGroup } from '@angular/forms';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { TextArea } from '@shared/components/form-inputs/components/textarea/textarea';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
	selector: 'hyr-approve-offer-modal',
	templateUrl: './approve-offer-modal.component.html',
	styleUrls: ['./approve-offer-modal.component.scss'],
})
export class ApproveOfferModalComponent implements OnInit {
	constructor(private inputsGenerator: InputsGeneratorService, public activeModal: NgbActiveModal) {}

	formGroup = new FormGroup({});
	approveReason: InputBase<string> = new TextArea({
		key: 'approveReason',
		label: 'talent_acquisition.approve_reason',
		config: {
			rows: 5,
		},
		validation: {
			min: 10,
			required: true,
		},
	});

	ngOnInit(): void {
		this.formGroup.addControl('approveReason', this.inputsGenerator.generateFormControl(this.approveReason));
	}
}
