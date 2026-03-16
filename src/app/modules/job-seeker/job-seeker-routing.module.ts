import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { ProfileV2Component } from '@v2/profile-v2/components/profile-v2/profile-v2.component';
import { IsProfileCompletedGuard } from './guards/is-profile-completed.guard';
import { JobsComponent } from './jobs/jobs.component';
import { MyCoursesComponent } from '@modules/v2/jobs-v2/my-courses/my-courses.component';
import { isCourseScreenVisibleGuard } from './guards/is-course-screen-visible.guard';
import { ScreenVisibilityGuard } from '@shared/guards/screen-visibility.guard';
import { SCREEN_KEYS } from '@shared/constants/screen-visibility';

const routes: Routes = [
	{
		path: 'jobs',
		component: JobsComponent,
		canActivate: [ScreenVisibilityGuard],
		data: { screenKey: SCREEN_KEYS.JOB_SCREEN },
		children: [{ path: '', loadChildren: () => import('./jobs/jobs.module').then(m => m.JobsModule) }],
	},
	{ path: 'profile', component: ProfileV2Component, canActivate: [IsProfileCompletedGuard] },
	{
		path: 'courses',
		children: [{ path: 'my-courses', component: MyCoursesComponent, canActivate: [isCourseScreenVisibleGuard] }],
	},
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
