import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { AdminRoutingModule } from './admin-routing.module';
import { UsersModule } from './users/users.module';
import { DropdownValuesModule } from './dropdown-values/dropdown-values.module';
import { SettingsModule } from './settings/settings.module';

@NgModule({
	imports: [CommonModule, AdminRoutingModule, UsersModule, DropdownValuesModule, SettingsModule],
})
export class AdminModule {}
