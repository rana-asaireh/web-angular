import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RemindersRoutingModule } from './reminders-routing.module';
import { RemindersComponent } from './reminders/reminders.component';
import { SharedModule } from '@shared/shared.module';
import { ReminderSubmitFormComponent } from './reminders/reminder-submit-form/reminder-submit-form.component';
import {ReactiveFormsModule} from "@angular/forms";

@NgModule({
	declarations: [RemindersComponent, ReminderSubmitFormComponent],
    imports: [CommonModule, RemindersRoutingModule, SharedModule, ReactiveFormsModule],
})
export class RemindersModule {}
