import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';

import { InternalDatabaseRoutingModule } from './internal-database-routing.module';
import { SharedModule } from '@shared/shared.module';
import { ReactiveFormsModule } from '@angular/forms';
import { EditEmployeeFormComponent } from './edit-employee-form/edit-employee-form.component';
import { EmployeeAdditionalInformationSectionComponent } from './edit-employee-form/employee-additional-information-section/employee-additional-information-section.component';
import { EmployeeTalentFormComponent } from './edit-employee-form/employee-additional-information-section/employee-talent-form/employee-talent-form.component';
import { EmployeeCompensationAndBenefitFormComponent } from './edit-employee-form/employee-compensation-and-benefit-form/employee-compensation-and-benefit-form.component';
import { BasePayFormComponent } from './edit-employee-form/employee-compensation-and-benefit-form/base-pay-form/base-pay-form.component';
import { FixedMonthlyCashFormComponent } from './edit-employee-form/employee-compensation-and-benefit-form/fixed-monthly-cash-form/fixed-monthly-cash-form.component';
import { TotalEarningsFormComponent } from './edit-employee-form/employee-compensation-and-benefit-form/total-earnings-form/total-earnings-form.component';
import { TotalRemunerationFormComponent } from './edit-employee-form/employee-compensation-and-benefit-form/total-remuneration-form/total-remuneration-form.component';
import { EmployeeJobDetailsFormComponent } from './edit-employee-form/employee-job-details-form/employee-job-details-form.component';
import { CompensationAndBenefitCardComponent } from './edit-employee-form/employee-compensation-and-benefit-form/compensation-and-benefit-card/compensation-and-benefit-card.component';
import { JobDetailsTableComponent } from './edit-employee-form/employee-job-details-form/job-details-table/job-details-table.component';
import { EmployeeTalentFormModalComponent } from './edit-employee-form/employee-additional-information-section/employee-talent-form-modal/employee-talent-form-modal.component';
import { EmployeeCompensationAndBenefitFormModalComponent } from './edit-employee-form/employee-compensation-and-benefit-form/employee-compensation-and-benefit-form-modal/employee-compensation-and-benefit-form-modal.component';
import { EmployeeJobDetailsFormModalComponent } from './edit-employee-form/employee-job-details-form/employee-job-details-form-modal/employee-job-details-form-modal.component';
import { EmployeeSpecialtiesSectionComponent } from './edit-employee-form/employee-specialties-section/employee-specialties-section.component';
import { EmployeeSpecialtyFormModalComponent } from './edit-employee-form/employee-specialties-section/employee-specialty-form-modal/employee-specialty-form-modal.component';
@NgModule({
	declarations: [
		EditEmployeeFormComponent,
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
		EmployeeTalentFormModalComponent,
		EmployeeCompensationAndBenefitFormModalComponent,
		EmployeeJobDetailsFormModalComponent,
		EmployeeSpecialtiesSectionComponent,
		EmployeeSpecialtyFormModalComponent,
	],
	imports: [CommonModule, InternalDatabaseRoutingModule, SharedModule, ReactiveFormsModule, NgbModule],
})
export class InternalDatabaseModule {}
