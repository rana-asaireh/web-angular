import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { DashboardRoutingModule } from './dashboard-routing.module';
import { DashboardWrapperComponent } from './dashboard-wrapper/dashboard-wrapper.component';
import { AdvancedSearchComponent } from './dashboard-wrapper/advanced-search/advanced-search.component';
import { SharedModule } from '@shared/shared.module';
import { ReactiveFormsModule } from '@angular/forms';

@NgModule({
	declarations: [DashboardWrapperComponent, AdvancedSearchComponent],
	imports: [CommonModule, DashboardRoutingModule, SharedModule, ReactiveFormsModule],
})
export class DashboardModule {}
