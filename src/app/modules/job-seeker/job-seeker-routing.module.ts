import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { IsProfileCompletedGuard } from './guards/is-profile-completed.guard';
import { JobsComponent } from './jobs/jobs.component';
import { ProfileComponent } from './profile/profile.component';

const routes: Routes = [
	{
		path: 'jobs',
		component: JobsComponent,
		children: [{ path: '', loadChildren: () => import('./jobs/jobs.module').then(m => m.JobsModule) }],
	},
	{ path: 'profile', component: ProfileComponent, canActivate: [IsProfileCompletedGuard] },
	{
		path: 'assessments',
		children: [
			{ path: '', loadChildren: () => import('./assessments/assessments.module').then(m => m.AssessmentsModule) },
		],
	},
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class JobSeekerRoutingModule {}
