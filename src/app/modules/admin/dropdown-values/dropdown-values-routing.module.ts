import { RouterModule, Routes } from '@angular/router';
import { JobSeekerComponent } from './job-seeker/job-seeker.component';
import { JobPostComponent } from './job-post/job-post.component';
import JobSeekerRoutes from './job-seeker/job-seeker-routes';
import JobPostRoutes from './job-post/job-post-routes';
import InternalDatabaseRoutes from './internal-database-routes';
import { NgModule } from '@angular/core';
import { ListGuard } from './internal-database-guards/list.guard';
import { InternalDatabaseGuard } from '../internal-database/guards/internal-database.guard';

const routes: Routes = [
	{ path: 'job-seeker', component: JobSeekerComponent, children: JobSeekerRoutes },
	{ path: 'job-post', component: JobPostComponent, children: JobPostRoutes },
	{
		path: 'internal-database',
		component: JobPostComponent,
		children: InternalDatabaseRoutes,
		canActivate: [ListGuard, InternalDatabaseGuard],
	},
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class DropdownValuesRoutingModule {}
