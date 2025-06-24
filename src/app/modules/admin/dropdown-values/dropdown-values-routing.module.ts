import { RouterModule, Routes } from '@angular/router';
import { JobSeekerComponent } from './job-seeker/job-seeker.component';
import { JobPostComponent } from './job-post/job-post.component';
import JobSeekerRoutes from './job-seeker/job-seeker-routes';
import JobPostRoutes from './job-post/job-post-routes';
import MultiEmployerRoutes from './multi-employer/multi-employer-routes';
import InternalDatabaseRoutes from './internal-database-routes';
import { NgModule } from '@angular/core';
import { InternalDatabaseGuard } from '../internal-database/guards/internal-database.guard';
import { DropdownListGuard } from './dropdown-list.guard';
import { DropdownValuesListGuard } from './dropdown-values-list.guard';
import { MultiEmployerComponent } from './multi-employer/multi-employer.component';
import { IsSiteManagerGuard } from 'src/app/app-guards/is-site-manager-guard/is-site-manager-guard.guard';
import { BannedCandidatesComponent } from './banned-candidates/banned-candidates.component';
import { BannedCandidatesGuard } from './banned-candidates/banned-candidates.guard';

const routes: Routes = [
	{
		path: 'job-seeker',
		component: JobSeekerComponent,
		children: JobSeekerRoutes,
		canActivate: [DropdownValuesListGuard],
	},
	{ path: 'job-post', component: JobPostComponent, children: JobPostRoutes, canActivate: [DropdownValuesListGuard] },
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
	{ path: 'banned-candidates', component: BannedCandidatesComponent, canActivate: [BannedCandidatesGuard] },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class DropdownValuesRoutingModule {}
