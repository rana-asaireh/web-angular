import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { DashboardWrapperComponent } from './dashboard-wrapper/dashboard-wrapper.component';
import { DashboardGuard } from './guards/dashboard.guard';

const routes: Routes = [{ path: '', component: DashboardWrapperComponent, canActivate: [DashboardGuard] }];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class DashboardRoutingModule {}
