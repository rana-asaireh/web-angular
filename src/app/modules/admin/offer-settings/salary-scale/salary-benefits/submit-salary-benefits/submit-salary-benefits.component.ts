import { Component, OnInit } from '@angular/core';
import { SalaryBenefitsService } from '../service/salary-benefits.service';
import { Location } from '@angular/common';

@Component({
	selector: 'hyr-submit-salary-benefits',
	templateUrl: './submit-salary-benefits.component.html',
	styleUrls: ['./submit-salary-benefits.component.scss'],
})
export class SubmitSalaryBenefitsComponent implements OnInit {
	constructor(private salaryBenefitsService: SalaryBenefitsService, private location: Location) {}

	benefitsFormId: string | null = '';
	action = 'create';

	ngOnInit(): void {}

	submitSalaryBenefitForm($event: any): void {
		console.log($event);
		this.salaryBenefitsService.createSalaryBenefits($event).subscribe((data: any) => {
			console.log(data);
		});
	}

	goBack(): void {
		this.location.back();
	}
}
