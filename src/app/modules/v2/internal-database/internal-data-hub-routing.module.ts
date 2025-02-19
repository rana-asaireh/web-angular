import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { canEditInternalDatabaseGuard } from '@modules/admin/internal-database/guards/can-edit-internal-database.guard';
import { canViewInternalDatabaseGuard } from '@modules/admin/internal-database/guards/can-view-internal-database.guard';
import { InternalDataHubGuard } from './guards/internal-data-hub.guard';
import { InternalDataHubBuilderComponent } from './components/internal-data-hub-builder/internal-data-hub-builder.component';

const routes: Routes = [
	{
		path: 'edit/:id',
		component: InternalDataHubBuilderComponent,
		canActivate: [InternalDataHubGuard, canEditInternalDatabaseGuard],
	},
	{
		path: 'view/:id',
		component: InternalDataHubBuilderComponent,
		canActivate: [InternalDataHubGuard, canViewInternalDatabaseGuard],
	},
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class InternalDatabaseRoutingModule {}
