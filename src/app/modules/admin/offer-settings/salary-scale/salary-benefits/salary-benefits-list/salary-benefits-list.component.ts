import { Component, OnInit } from '@angular/core';
import { SalaryBenefitsService } from '../service/salary-benefits.service';

@Component({
	selector: 'hyr-salary-benefits-list',
	templateUrl: './salary-benefits-list.component.html',
	styleUrls: ['./salary-benefits-list.component.scss'],
})
export class SalaryBenefitsListComponent implements OnInit {
	constructor(private salaryBenefitsService: SalaryBenefitsService) {}

	ngOnInit(): void {
		this.getSalaryBenefits();
	}

	getSalaryBenefits(): void {
		this.salaryBenefitsService.getSalaryBenefits().subscribe((data: any) => {
			console.log(data);
		});
	}
}
