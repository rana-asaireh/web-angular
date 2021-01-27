import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { AdminRoutingModule } from './admin-routing.module';
import { UsersModule } from './users/users.module';
import { DropdownValuesModule } from './dropdown-values/dropdown-values.module';
import { SettingsModule } from './settings/settings.module';
import { RolesModule } from './roles/roles.module';

@NgModule({
	imports: [CommonModule, AdminRoutingModule, UsersModule, DropdownValuesModule, SettingsModule, RolesModule],
})
export class AdminModule {}
