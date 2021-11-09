import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { InternalDatabaseRoutingModule } from './internal-database-routing.module';
import { SharedModule } from '@shared/shared.module';
import { ReactiveFormsModule } from '@angular/forms';
import { AddNewEmployeeFormComponent } from './add-new-employee-form/add-new-employee-form.component';
import { EmployeeAdditionalInformationSectionComponent } from './add-new-employee-form/employee-additional-information-section/employee-additional-information-section.component';
import { EmployeeTalentFormComponent } from './add-new-employee-form/employee-additional-information-section/employee-talent-form/employee-talent-form.component';
import { EmployeeCompensationAndBenefitFormComponent } from './add-new-employee-form/employee-compensation-and-benefit-form/employee-compensation-and-benefit-form.component';
import { BasePayFormComponent } from './add-new-employee-form/employee-compensation-and-benefit-form/base-pay-form/base-pay-form.component';
import { FixedMonthlyCashFormComponent } from './add-new-employee-form/employee-compensation-and-benefit-form/fixed-monthly-cash-form/fixed-monthly-cash-form.component';
import { TotalEarningsFormComponent } from './add-new-employee-form/employee-compensation-and-benefit-form/total-earnings-form/total-earnings-form.component';
import { TotalRemunerationFormComponent } from './add-new-employee-form/employee-compensation-and-benefit-form/total-remuneration-form/total-remuneration-form.component';
import { EmployeeJobDetailsFormComponent } from './add-new-employee-form/employee-job-details-form/employee-job-details-form.component';
import { CompensationAndBenefitCardComponent } from './add-new-employee-form/employee-compensation-and-benefit-form/compensation-and-benefit-card/compensation-and-benefit-card.component';
import { JobDetailsTableComponent } from './add-new-employee-form/employee-job-details-form/job-details-table/job-details-table.component';

@NgModule({
	declarations: [
		AddNewEmployeeFormComponent,
		EmployeeAdditionalInformationSectionComponent,
		EmployeeTalentFormComponent,
		EmployeeCompensationAndBenefitFormComponent,
		BasePayFormComponent,
		FixedMonthlyCashFormComponent,
		TotalEarningsFormComponent,
		TotalRemunerationFormComponent,
		EmployeeJobDetailsFormComponent,
		CompensationAndBenefitCardComponent,
		JobDetailsTableComponent,
	],
	imports: [CommonModule, InternalDatabaseRoutingModule, SharedModule, ReactiveFormsModule],
})
export class InternalDatabaseModule {}
