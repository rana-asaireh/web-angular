import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Datepicker } from '@shared/components/form-inputs/components/datepicker/datepicker';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';

@Component({
	selector: 'hyr-employee-compensation-and-benefit-form',
	templateUrl: './employee-compensation-and-benefit-form.component.html',
	styleUrls: ['./employee-compensation-and-benefit-form.component.scss'],
})
export class EmployeeCompensationAndBenefitFormComponent implements OnInit {
	@Input() form: FormGroup = new FormGroup({});

	benefitTimeFrameFrom = new Datepicker({
		key: 'benefit_time_frame_from',
		label: 'internal_database.time_frame',
		placeholder: 'internal_database.from',
		value: '',
		config: {
			defaultEmpty: true,
		},
	});
	benefitTimeFrameTo = new Datepicker({
		key: 'benefit_time_frame_to',
		label: '',
		placeholder: 'internal_database.to',
		value: '',
		config: {
			defaultEmpty: true,
		},
	});

	constructor(private inputGeneratorService: InputsGeneratorService) {}

	ngOnInit(): void {
		this.addControlsToForm();
	}

	addControlsToForm(): void {
		this.form.addControl(
			this.benefitTimeFrameFrom.key,
			this.inputGeneratorService.generateFormControl(this.benefitTimeFrameFrom),
		);
		this.form.addControl(
			this.benefitTimeFrameTo.key,
			this.inputGeneratorService.generateFormControl(this.benefitTimeFrameTo),
		);
	}

	calculateTotals(): void {
		this.calculateBasePay();
		this.calculateFixedMonthlyCash();
		this.calculateTotalEarnings();
		this.calculateTotalRemuneration();
	}

	calculateBasePay(): void {
		const basePay =
			Number(this.form.value.basic_salary) +
			Number(this.form.value.fixed_ot) +
			Number(this.form.value.monthly_fixed_allowance);
		this.form.get('base_pay')?.setValue(basePay);
	}

	calculateFixedMonthlyCash(): void {
		const fixedMonthlyCash =
			Number(this.form.value.base_pay) +
			Number(this.form.value.site_allowance) +
			Number(this.form.value.position_allowance) +
			Number(this.form.value.certification_allowance);
		this.form.get('fixed_monthly_cash')?.setValue(fixedMonthlyCash);
	}

	calculateTotalEarnings(): void {
		const totalEarnings = Number(this.form.value.fixed_monthly_cash) + Number(this.form.value.incentive);
		this.form.get('total_earnings')?.setValue(totalEarnings);
	}

	calculateTotalRemuneration(): void {
		const totalRemuneration =
			Number(this.form.value.total_earnings) +
			Number(this.form.value.hardship_allowance) +
			Number(this.form.value.accommodation_live_out_allowance) +
			Number(this.form.value.signing_bonus);
		this.form.get('total_remuneration')?.setValue(totalRemuneration);
	}
}
