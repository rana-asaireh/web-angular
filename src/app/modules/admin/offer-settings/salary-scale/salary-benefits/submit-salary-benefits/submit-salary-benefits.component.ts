import { Component, OnInit } from '@angular/core';
import { SalaryBenefitsService } from '../service/salary-benefits.service';

@Component({
	selector: 'hyr-submit-salary-benefits',
	templateUrl: './submit-salary-benefits.component.html',
	styleUrls: ['./submit-salary-benefits.component.scss'],
})
export class SubmitSalaryBenefitsComponent implements OnInit {
	constructor(private salaryBenefitsService: SalaryBenefitsService) {}

	benefitsFormId: string | null = '';
	action = 'create';

	ngOnInit(): void {}

	submitSalaryBenefitForm($event: any): void {
		console.log($event);
		this.salaryBenefitsService.createSalaryBenefits($event).subscribe((data: any) => {
			console.log(data);
		});
	}
}
