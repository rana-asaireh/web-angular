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

@NgModule({
	declarations: [
		InternalDatabaseListComponent,
		InternalDatabaseTableComponent,
		EmployeeProfileComponent,
		EmployeeGeneralInformationComponent,
		EmployeeVideoComponent,
		EmployeePersonalInformationComponent,
		EmployeeWorkExperienceComponent,
	],
	imports: [CommonModule, InternalDatabaseRoutingModule, SharedModule, ReactiveFormsModule],
})
export class InternalDatabaseModule {}
