import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { ProfileV2Component } from '@v2/profile-v2/components/profile-v2/profile-v2.component';
import { IsProfileCompletedGuard } from './guards/is-profile-completed.guard';
import { JobsComponent } from './jobs/jobs.component';

const routes: Routes = [
	{
		path: 'jobs',
		component: JobsComponent,
		children: [{ path: '', loadChildren: () => import('./jobs/jobs.module').then(m => m.JobsModule) }],
	},
	{ path: 'profile', component: ProfileV2Component, canActivate: [IsProfileCompletedGuard] },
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
