import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';

@Component({
	selector: 'hyr-base-pay-form',
	templateUrl: './base-pay-form.component.html',
	styleUrls: ['./base-pay-form.component.scss'],
})
export class BasePayFormComponent implements OnInit {
	@Input() form: FormGroup = new FormGroup({});
	@Output() valuesChanged = new EventEmitter<any>();

	basicSalary = new TextBox({
		key: 'basic_salary',
		label: 'internal_database.basic_salary',
		placeholder: 'others.enter_v2',
		type: 'number',
		validation: { min: 0, max: 9999999999 },
	});
	fixedOT = new TextBox({
		key: 'fixed_ot',
		label: 'internal_database.fixed_ot',
		placeholder: 'others.enter_v2',
		type: 'number',
		validation: { min: 0 },
	});
	monthlyFixedAllowance = new TextBox({
		key: 'monthly_fixed_allowance',
		label: 'internal_database.monthly_fixed_allowance',
		placeholder: 'others.enter_v2',
		type: 'number',
		validation: { min: 0 },
	});
	basePay = new TextBox({
		key: 'base_pay',
		label: 'internal_database.base_pay',
		placeholder: 'internal_database.enter',
		type: 'number',
		config: {
			isDisabled: true,
			hideTopLabel: true,
		},
		validation: { min: 0 },
	});

	constructor(private inputGeneratorService: InputsGeneratorService) {}

	ngOnInit(): void {
		this.addControlsToForm();
	}

	addControlsToForm(): void {
		this.form.addControl(this.basicSalary.key, this.inputGeneratorService.generateFormControl(this.basicSalary));
		this.form.addControl(this.fixedOT.key, this.inputGeneratorService.generateFormControl(this.fixedOT));
		this.form.addControl(
			this.monthlyFixedAllowance.key,
			this.inputGeneratorService.generateFormControl(this.monthlyFixedAllowance),
		);
		this.form.addControl(this.basePay.key, this.inputGeneratorService.generateFormControl(this.basePay));
	}
}
