import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { RemindersComponent } from './components/reminders/reminders.component';
import { NewVersionNavigationGuard } from '@modules/admin/settings/theme/guards/new-version-navigation-guard';

const routes: Routes = [{ path: '', component: RemindersComponent, canActivate: [NewVersionNavigationGuard] }];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class RemindersRoutingModule {}
