import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';

@Component({
	selector: 'hyr-fixed-monthly-cash-form',
	templateUrl: './fixed-monthly-cash-form.component.html',
	styleUrls: ['./fixed-monthly-cash-form.component.scss'],
})
export class FixedMonthlyCashFormComponent implements OnInit {
	@Input() form: FormGroup = new FormGroup({});

	siteAllowance = new TextBox({
		key: 'site_allowance',
		label: 'internal_database.site_allowance',
		type: 'number',
		validation: { min: 0 },
	});
	positionAllowance = new TextBox({
		key: 'position_allowance',
		label: 'internal_database.position_allowance',
		type: 'number',
		validation: { min: 0 },
	});
	certificationAllowance = new TextBox({
		key: 'certification_allowance',
		label: 'internal_database.certification_allowance',
		type: 'number',
		validation: { min: 0 },
	});
	fixedMonthlyCash = new TextBox({
		key: 'fixed_monthly_cash',
		label: 'internal_database.fixed_monthly_cash',
		type: 'number',
		config: {
			isReadOnly: true,
			description: 'internal_database.fixed_monthly_cash_description',
		},
		validation: { min: 0 },
	});

	constructor(private inputGeneratorService: InputsGeneratorService) {}

	ngOnInit(): void {
		this.addControlsToForm();
	}

	addControlsToForm(): void {
		this.form.addControl(
			this.siteAllowance.key,
			this.inputGeneratorService.generateFormControl(this.siteAllowance),
		);
		this.form.addControl(
			this.positionAllowance.key,
			this.inputGeneratorService.generateFormControl(this.positionAllowance),
		);
		this.form.addControl(
			this.certificationAllowance.key,
			this.inputGeneratorService.generateFormControl(this.certificationAllowance),
		);
		this.form.addControl(
			this.fixedMonthlyCash.key,
			this.inputGeneratorService.generateFormControl(this.fixedMonthlyCash),
		);
	}

	calculateFixedMonthlyCash(): void {
		const fixedMonthlyCash =
			Number(this.form.value.base_pay) +
			Number(this.form.value[this.siteAllowance.key]) +
			Number(this.form.value[this.positionAllowance.key]) +
			Number(this.form.value[this.certificationAllowance.key]);
		this.form.get(this.fixedMonthlyCash.key)?.setValue(fixedMonthlyCash);
	}
}
