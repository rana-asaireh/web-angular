import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthenticatedGuard } from './guards/authenticated.guard';
import { AdminLayoutComponent } from './layout/admin-layout/admin-layout.component';
import { PageNotFoundLayoutComponent } from './layout/page-not-found-layout/page-not-found-layout.component';
import { UnauthenticatedLayoutComponent } from './layout/unauthenticated-layout/unauthenticated-layout.component';
import { AdminRoutingModule } from './modules/admin/admin-routing.module';
import { JobSeekerLayoutComponent } from './layout/job-seeker-layout/job-seeker-layout.component';
import { IsAdminGuard } from './modules/admin/guards/isAdmin.guard';
import { IsJobSeekerGuard } from './modules/job-seeker/guards/is-job-seeker.guard';
import { AuthGuard } from './modules/auth/guards/auth.guard';
import { CandidateSearchGuard } from './modules/admin/candidate-search/guards/candidate-search.guard';

const routes: Routes = [
	{
		path: 'auth',
		component: UnauthenticatedLayoutComponent,
		children: [{ path: '', loadChildren: () => import('./modules/auth/auth.module').then(m => m.AuthModule) }],
	},
	{
		path: 'admin',
		component: AdminLayoutComponent,
		canActivate: [AuthenticatedGuard, IsAdminGuard],
		children: [
			{ path: '', loadChildren: () => import('./modules/admin/admin.module').then(m => m.AdminModule) },
			{
				path: 'settings',
				loadChildren: () => import('./modules/admin/settings/settings.module').then(m => m.SettingsModule),
			},
			{
				path: 'org-structure',
				loadChildren: () =>
					import('./modules/admin/org-structure/org-structure.module').then(m => m.OrgStructureModule),
			},
			{
				path: 'evaluation-form',
				loadChildren: () =>
					import('./modules/admin/evaluation-form/evaluation-form.module').then(m => m.EvaluationFormModule),
			},
			{
				path: 'offer-settings',
				loadChildren: () =>
					import('./modules/admin/offer-settings/offer-settings.module').then(m => m.OfferSettingsModule),
			},
			{
				path: 'email-templates',
				loadChildren: () =>
					import('./modules/admin/email-templates/email-templates.module').then(m => m.EmailTemplatesModule),
			},
			{
				path: 'man-power-plan',
				loadChildren: () =>
					import('./modules/admin/man-power-plan/man-power-plan.module').then(m => m.ManPowerPlanModule),
			},
			{
				path: 'talent-acquisition',
				loadChildren: () =>
					import('./modules/admin/talent-acquisition/talent-acquisition.module').then(
						m => m.TalentAcquisitionModule,
					),
			},
			{
				path: 'candidate-search',
				canActivate: [CandidateSearchGuard],
				loadChildren: () =>
					import('./modules/admin/candidate-search/candidate-search.module').then(
						m => m.CandidateSearchModule,
					),
			},
		],
	},
	{
		path: 'job-seeker',
		component: JobSeekerLayoutComponent,
		canActivate: [AuthenticatedGuard, IsJobSeekerGuard],
		children: [
			{
				path: '',
				loadChildren: () => import('./modules/job-seeker/job-seeker.module').then(m => m.JobSeekerModule),
			},
		],
	},
	{ path: '', redirectTo: !AuthGuard ? 'auth' : 'admin/dropdown-values/job-seeker/sectors', pathMatch: 'full' },
	{ path: '**', component: PageNotFoundLayoutComponent },
];

@NgModule({
	imports: [AdminRoutingModule, RouterModule.forRoot(routes)],
	exports: [RouterModule],
})
export class AppRoutingModule {}
