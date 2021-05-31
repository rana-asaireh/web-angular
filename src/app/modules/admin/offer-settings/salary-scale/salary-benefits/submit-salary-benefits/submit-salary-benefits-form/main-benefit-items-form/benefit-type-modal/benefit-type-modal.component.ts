import { Component, Input, OnInit } from '@angular/core';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { FormGroup } from '@angular/forms';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
	selector: 'hyr-benefit-type-modal',
	templateUrl: './benefit-type-modal.component.html',
	styleUrls: ['./benefit-type-modal.component.scss'],
})
export class BenefitTypeModalComponent implements OnInit {
	constructor(private inputsGenerator: InputsGeneratorService, public activeModal: NgbActiveModal) {}

	@Input() formGroup = new FormGroup({});
	benefitTypes: InputBase<string> = new Dropdown({
		key: 'benefitTypes',
		label: 'settings.offer_settings.select_benefit_type',
		value: 'percentage',
		options: [
			{
				id: 1,
				key: 'percentage',
				value: 'Percentage',
			},
			{
				id: 3,
				key: 'free_text',
				value: 'Free Text',
			},
			{
				id: 2,
				key: 'amount',
				value: 'Amount',
			},
		],
		validation: {
			required: true,
		},
		config: {
			isSearchable: true,
		},
	});

	ngOnInit(): void {
		this.formGroup.addControl('benefitTypes', this.inputsGenerator.generateFormControl(this.benefitTypes));
	}

	confirmSelection(value: any): void {
		this.activeModal.close(value);
	}
}
