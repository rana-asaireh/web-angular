import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { RemindersComponent } from './reminders/reminders.component';
import {ReminderSubmitFormComponent} from "./reminders/reminder-submit-form/reminder-submit-form.component";
import {CreateGuard} from "./guards/create.guard";
import {UpdateGuard} from "./guards/update.guard";
import {ListGuard} from "../roles/guards/list.guard";

const routes: Routes = [
    { path: '', component: RemindersComponent, canActivate: [ListGuard] },
    { path: 'create', component: ReminderSubmitFormComponent, canActivate: [CreateGuard]  },
    { path: 'update/:id', component: ReminderSubmitFormComponent, canActivate: [UpdateGuard] },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class RemindersRoutingModule {}
