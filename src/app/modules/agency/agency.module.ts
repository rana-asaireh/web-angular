import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AgencyRoutingModule } from './agency-routing.module';
import { AgencyComponent } from './agency.component';
import { AgenciesListComponent } from './agencies-list/agencies-list.component';
import { AgencyItemComponent } from './agencies-list/agency-item/agency-item.component';
import { SharedModule } from '@shared/shared.module';
import { AddAgencyModalComponent } from './add-agency-modal/add-agency-modal.component';
import { ReactiveFormsModule } from '@angular/forms';

@NgModule({
	declarations: [AgencyComponent, AgenciesListComponent, AgencyItemComponent, AddAgencyModalComponent],
	imports: [CommonModule, AgencyRoutingModule, SharedModule, ReactiveFormsModule],
})
export class AgencyModule {}
