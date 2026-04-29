import { RouterModule, Routes } from '@angular/router';
import { JobPostComponent } from './job-post/job-post.component';
import MultiEmployerRoutes from './multi-employer/multi-employer-routes';
import InternalDatabaseRoutes from './internal-database-routes';
import { NgModule } from '@angular/core';
import { InternalDatabaseGuard } from '../internal-database/guards/internal-database.guard';
import { DropdownListGuard } from './dropdown-list.guard';
import { MultiEmployerComponent } from './multi-employer/multi-employer.component';
import { IsSiteManagerGuard } from 'src/app/app-guards/is-site-manager-guard/is-site-manager-guard.guard';
import { NewVersionNavigationGuard } from '@new-version-app/guards/new-version-navigation-guard';

const routes: Routes = [
	{
		path: 'internal-database',
		component: JobPostComponent,
		children: InternalDatabaseRoutes,
		canActivate: [DropdownListGuard, InternalDatabaseGuard],
	},
	{
		path: 'multi-employer',
		component: MultiEmployerComponent,
		children: MultiEmployerRoutes,
		canActivate: [IsSiteManagerGuard],
	},
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class DropdownValuesRoutingModule {}
