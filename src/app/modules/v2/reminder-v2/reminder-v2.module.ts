import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { SharedModule } from '@shared/shared.module';
import { ReactiveFormsModule } from '@angular/forms';
import { ReminderFormModalComponent } from './components/reminder-form-modal/reminder-form-modal.component';

@NgModule({
	declarations: [ReminderFormModalComponent],
	imports: [CommonModule, SharedModule, ReactiveFormsModule],
})
export class RemindersModule {}
