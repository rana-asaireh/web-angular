import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { canEditInternalDatabaseGuard } from '@modules/admin/internal-database/guards/can-edit-internal-database.guard';
import { InternalDatabaseGuard } from '@modules/admin/internal-database/guards/internal-database.guard';
import { InternalDatabaseBuilderComponent } from './components/internal-database-builder/internal-database-builder.component';
import { canViewInternalDatabaseGuard } from '@modules/admin/internal-database/guards/can-view-internal-database.guard';

const routes: Routes = [
	{
		path: 'edit/:id',
		component: InternalDatabaseBuilderComponent,
		canActivate: [InternalDatabaseGuard, canEditInternalDatabaseGuard],
	},
	{
		path: 'view/:id',
		component: InternalDatabaseBuilderComponent,
		canActivate: [InternalDatabaseGuard, canViewInternalDatabaseGuard],
	},
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class InternalDatabaseRoutingModule {}
