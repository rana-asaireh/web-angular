import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { InternalDataHubGuard } from './guards/internal-data-hub.guard';
import { InternalDataHubBuilderComponent } from './components/internal-data-hub-builder/internal-data-hub-builder.component';
import { CanViewInternalDataHubGuard } from './guards/can-view-internal-data-hub.guard';
import { CanEditInternalDataHubGuard } from './guards/can-edit-internal-data-hub.guard';

const routes: Routes = [
	{
		path: 'edit/:id',
		component: InternalDataHubBuilderComponent,
		canActivate: [InternalDataHubGuard, CanEditInternalDataHubGuard],
	},
	{
		path: 'view/:id',
		component: InternalDataHubBuilderComponent,
		canActivate: [InternalDataHubGuard, CanViewInternalDataHubGuard],
	},
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class InternalDataHubRoutingModule {}
