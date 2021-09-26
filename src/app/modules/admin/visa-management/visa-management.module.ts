import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { VisaManagementRoutingModule } from './visa-management-routing.module';
import { VisaManagementListComponent } from './visa-management-list/visa-management-list.component';
import { SharedModule } from '@shared/shared.module';
import { ReactiveFormsModule } from '@angular/forms';
import { VisaManagementItemComponent } from './visa-management-list/visa-management-item/visa-management-item.component';
import { VisaManagementFormComponent } from './visa-management-form/visa-management-form.component';

@NgModule({
	declarations: [VisaManagementListComponent, VisaManagementItemComponent, VisaManagementFormComponent],
	imports: [CommonModule, VisaManagementRoutingModule, SharedModule, ReactiveFormsModule],
})
export class VisaManagementModule {}
