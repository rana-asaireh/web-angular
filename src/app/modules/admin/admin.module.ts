import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { AdminRoutingModule } from './admin-routing.module';
import { UsersModule } from './users/users.module';
import { DropdownValuesModule } from './dropdown-values/dropdown-values.module';
import { SettingsModule } from './settings/settings.module';
import { RolesModule } from './roles/roles.module';
import { ManPowerPlanModule } from './man-power-plan/man-power-plan.module';
import { DynamicDocumentsModule } from './dynamic-document/dynamic-documents.module';
import { PermissionWarningComponent } from './permission-warning/permission-warning.component';
import { SharedModule } from '@shared/shared.module';

@NgModule({
	imports: [
		CommonModule,
		AdminRoutingModule,
		UsersModule,
		DropdownValuesModule,
		SettingsModule,
		RolesModule,
		ManPowerPlanModule,
		DynamicDocumentsModule,
		SharedModule,
	],
	declarations: [PermissionWarningComponent],
})
export class AdminModule {}
