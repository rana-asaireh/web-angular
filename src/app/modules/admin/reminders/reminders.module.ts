import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { RemindersRoutingModule } from './reminders-routing.module';
import { RemindersComponent } from './reminders/reminders.component';
import { RemindersFormComponent } from './reminders/reminders-form/reminders-form.component';
import { SharedModule } from '@shared/shared.module';

@NgModule({
	declarations: [RemindersComponent, RemindersFormComponent],
	imports: [CommonModule, RemindersRoutingModule, SharedModule],
})
export class RemindersModule {}
