import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';

@Component({
	selector: 'hyr-employee-compensation-and-benefit-form',
	templateUrl: './employee-compensation-and-benefit-form.component.html',
	styleUrls: ['./employee-compensation-and-benefit-form.component.scss'],
})
export class EmployeeCompensationAndBenefitFormComponent implements OnInit {
	@Input() form: FormGroup = new FormGroup({});

	constructor() {}

	ngOnInit(): void {}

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
