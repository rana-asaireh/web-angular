import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { InternalDatabaseRoutingModule } from './internal-database-routing.module';
import { InternalDatabaseListComponent } from './internal-database-list/internal-database-list.component';
import { SharedModule } from '@shared/shared.module';
import { ReactiveFormsModule } from '@angular/forms';
import { InternalDatabaseTableComponent } from './internal-database-list/internal-database-table/internal-database-table.component';
import { EmployeeProfileComponent } from './internal-database-list/employee-profile/employee-profile.component';
import { EmployeeGeneralInformationComponent } from './internal-database-list/employee-profile/employee-profile-components/employee-general-information/employee-general-information.component';
import { EmployeeVideoComponent } from './internal-database-list/employee-profile/employee-profile-components/employee-video/employee-video.component';
import { EmployeePersonalInformationComponent } from './internal-database-list/employee-profile/employee-profile-components/employee-personal-information/employee-personal-information.component';
import { EmployeeWorkExperienceComponent } from './internal-database-list/employee-profile/employee-profile-components/employee-work-experience/employee-work-experience.component';
import { AddNewEmployeeFormComponent } from './add-new-employee-form/add-new-employee-form.component';
import { EmployeeAdditionalInformationSectionComponent } from './add-new-employee-form/employee-additional-information-section/employee-additional-information-section.component';
import { EmployeeTalentFormComponent } from './add-new-employee-form/employee-additional-information-section/employee-talent-form/employee-talent-form.component';
import { EmployeeCompensationAndBenefitFormComponent } from './add-new-employee-form/employee-compensation-and-benefit-form/employee-compensation-and-benefit-form.component';
import { BasePayFormComponent } from './add-new-employee-form/employee-compensation-and-benefit-form/base-pay-form/base-pay-form.component';
import { FixedMonthlyCashFormComponent } from './add-new-employee-form/employee-compensation-and-benefit-form/fixed-monthly-cash-form/fixed-monthly-cash-form.component';
import { TotalEarningsFormComponent } from './add-new-employee-form/employee-compensation-and-benefit-form/total-earnings-form/total-earnings-form.component';
import { TotalRemunerationFormComponent } from './add-new-employee-form/employee-compensation-and-benefit-form/total-remuneration-form/total-remuneration-form.component';
import { EmployeeJobDetailsFormComponent } from './add-new-employee-form/employee-job-details-form/employee-job-details-form.component';
import { EmployeePersonalInformationFormComponent } from './add-new-employee-form/employee-personal-information-form/employee-personal-information-form.component';

@NgModule({
	declarations: [
		InternalDatabaseListComponent,
		InternalDatabaseTableComponent,
		EmployeeProfileComponent,
		EmployeeGeneralInformationComponent,
		EmployeeVideoComponent,
		EmployeePersonalInformationComponent,
		EmployeeWorkExperienceComponent,
		AddNewEmployeeFormComponent,
		EmployeeAdditionalInformationSectionComponent,
		EmployeeTalentFormComponent,
		EmployeeCompensationAndBenefitFormComponent,
		BasePayFormComponent,
		FixedMonthlyCashFormComponent,
		TotalEarningsFormComponent,
		TotalRemunerationFormComponent,
		EmployeeJobDetailsFormComponent,
		EmployeePersonalInformationFormComponent,
	],
	imports: [CommonModule, InternalDatabaseRoutingModule, SharedModule, ReactiveFormsModule],
})
export class InternalDatabaseModule {}
