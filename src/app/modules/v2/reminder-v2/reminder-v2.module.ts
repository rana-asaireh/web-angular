import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { SharedModule } from '@shared/shared.module';
import { ReactiveFormsModule } from '@angular/forms';
import { RemindersRoutingModule } from './reminders-routing.module';
import { RemindersComponent } from './components/reminders/reminders.component';
import { ReminderFormModalComponent } from './components/reminder-form-modal/reminder-form-modal.component';

@NgModule({
	declarations: [RemindersComponent, ReminderFormModalComponent],
	imports: [CommonModule, RemindersRoutingModule, SharedModule, ReactiveFormsModule],
})
export class RemindersModule {}
