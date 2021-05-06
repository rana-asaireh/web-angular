import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { FormGroup } from '@angular/forms';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';

@Component({
	selector: 'hyr-benefit-type-modal',
	templateUrl: './benefit-type-modal.component.html',
	styleUrls: ['./benefit-type-modal.component.scss'],
})
export class BenefitTypeModalComponent implements OnInit {
	constructor(private inputsGenerator: InputsGeneratorService) {}

	@Output() confirmSelect = new EventEmitter<any>();
	@Output() closeModal = new EventEmitter<any>();
	@Input() formGroup = new FormGroup({});
	benefitTypes: InputBase<string> = new Dropdown({
		key: 'benefitTypes',
		label: 'settings.offer_settings.select_benefit_type',
		options: [
			{
				id: 0,
				key: 'free_text',
				value: 'Free Text',
			},
			{
				id: 1,
				key: 'amount',
				value: 'Amount',
			},
			{
				id: 2,
				key: 'percentage',
				value: 'Percentage',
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
}
