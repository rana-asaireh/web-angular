import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { RemindersComponent } from './components/reminders/reminders.component';
import { ListGuard } from './guards/list.guard';

const routes: Routes = [{ path: '', component: RemindersComponent, canActivate: [ListGuard] }];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class RemindersRoutingModule {}
