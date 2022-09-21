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
import { AgencyLayoutComponent } from './layout/agency-layout/agency-layout.component';
import { IsAgencyGuard } from './modules/agency/guards/isAgency.guard';
import { PublicPagesLayoutComponent } from './layout/public-pages-layout/public-pages-layout.component';
import { LandingPageLayoutComponent } from './layout/landing-page-layout/landing-page-layout.component';
import { TechnicalSettingsLayoutComponent } from './layout/technical-settings-layout/technical-settings-layout.component';
import { IsSystemUserGuard } from './modules/technical-settings/guards/is-system-user.guard';
import { UserSettingsLayoutComponent } from './layout/user-settings-layout/user-settings-layout.component';
// import { CandidateSearchV2Component } from './modules/v2/search/components/candidate-search-v2/candidate-search-v2.component';
// import { AgenciesListV2Component } from './modules/v2/agencies-module/components/agencies-list-v2/agencies-list-v2.component';
//import { InterviewsV2Component } from './modules/v2/jobs/interviews/components/interviews-v2/interviews-v2.component';
//import { JobsRequestionsV2Component } from './modules/v2/jobs/jobs-requestions/components/jobs-requestions-v2/jobs-requestions-v2.component';
//import { JobsBudgetVacanciesComponent } from './modules/v2/jobs/jobs-budget-vacancies/components/jobs-budget-vacancies/jobs-budget-vacancies.component';
//import { PublishedJobsComponent } from './modules/v2/jobs/published-jobs/components/published-jobs/published-jobs.component';
import { CandidateSearchV2Component } from './modules/v2/search/components/candidate-search-v2/candidate-search-v2.component';
import { JobsRoutingsListComponent } from './modules/v2/jobs/jobs-routings-list/jobs-routings-list.component';
import { AgenciesListV2Component } from './modules/v2/agencies-module/components/agencies-list-v2/agencies-list-v2.component';

const routes: Routes = [
	{
		path: 'v2',
		component: AdminLayoutComponent,
		children: [
			{
				path: 'jobs',
				component: JobsRoutingsListComponent,
			},
			{
				path: 'agencies',
				component: AgenciesListV2Component,
			},
			{
				path: 'candidate-search',
				component: CandidateSearchV2Component,
			},
		],
	},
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
			{
				path: 'dashboard',
				loadChildren: () => import('./modules/admin/dashboard/dashboard.module').then(m => m.DashboardModule),
			},
			{
				path: 'users',
				loadChildren: () => import('./modules/admin/users/users.module').then(m => m.UsersModule),
			},
			{
				path: 'roles',
				loadChildren: () => import('./modules/admin/roles/roles.module').then(m => m.RolesModule),
			},
			{
				path: 'dropdown-values',
				loadChildren: () =>
					import('./modules/admin/dropdown-values/dropdown-values.module').then(m => m.DropdownValuesModule),
			},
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
				path: 'survey-builder',
				loadChildren: () =>
					import('./modules/admin/survey-builder/survey-builder.module').then(m => m.SurveyBuilderModule),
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
				path: 'job-templates',
				loadChildren: () =>
					import('./modules/admin/job-templates/job-templates.module').then(m => m.JobTemplatesModule),
			},
			{
				path: 'stages-builder',
				loadChildren: () =>
					import('./modules/admin/stages-builder/stages-builder.module').then(m => m.StagesBuilderModule),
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
				path: 'job-question-builder',
				loadChildren: () =>
					import('./modules/admin/job-questions-builder/job-questions-builder.module').then(
						m => m.JobQuestionsBuilderModule,
					),
			},
			{
				path: 'reminders',
				loadChildren: () => import('./modules/admin/reminders/reminders.module').then(m => m.RemindersModule),
			},
			{
				path: 'job-extra-fields',
				loadChildren: () =>
					import('./modules/admin/job-extra-fields/job-extra-fields.module').then(
						m => m.JobExtraFieldsModule,
					),
			},
			{
				path: 'exportable-fields',
				loadChildren: () =>
					import('./modules/admin/exportable-fields/exportable-fields.module').then(
						m => m.JobExportableFieldsModule,
					),
			},
			{
				path: 'dictionary',
				loadChildren: () =>
					import('./modules/admin/dictionary/dictionary.module').then(m => m.DictionaryModule),
			},
			{
				path: 'agency',
				loadChildren: () => import('./modules/agency/agency.module').then(m => m.AgencyModule),
			},
			{
				path: 'visa-management',
				loadChildren: () =>
					import('./modules/admin/visa-management/visa-management.module').then(m => m.VisaManagementModule),
			},
			{
				path: 'internal-database',
				loadChildren: () =>
					import('./modules/admin/internal-database/internal-database.module').then(
						m => m.InternalDatabaseModule,
					),
			},
			{
				path: 'form-builder',
				loadChildren: () =>
					import('./modules/admin/form-builder/form-builder.module').then(m => m.FormBuilderModule),
			},
			{
				path: 'dynamic-documents',
				loadChildren: () =>
					import('./modules/admin/dynamic-document/dynamic-documents.module').then(
						m => m.DynamicDocumentsModule,
					),
			},
			{
				path: 'assessment-builder',
				loadChildren: () =>
					import('./modules/admin/assessment-builder/assessment-builder.module').then(
						m => m.AssessmentBuilderModule,
					),
			},
			{
				path: 'sorting-criteria',
				loadChildren: () =>
					import('./modules/admin/sorting-criteria/sorting-criteria.module').then(
						m => m.SortingCriteriaModule,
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
	{
		path: 'agency',
		component: AgencyLayoutComponent,
		canActivate: [AuthenticatedGuard, IsAgencyGuard],
		children: [
			{ path: '', loadChildren: () => import('./modules/agency/agency.module').then(m => m.AgencyModule) },
		],
	},
	{
		path: 'jobs',
		component: PublicPagesLayoutComponent,
		children: [
			{
				path: '',
				loadChildren: () => import('./modules/public-pages/public-pages.module').then(m => m.PublicPagesModule),
			},
		],
	},
	{
		path: 'system-admin',
		canActivate: [AuthenticatedGuard, IsSystemUserGuard],
		component: TechnicalSettingsLayoutComponent,
		children: [
			{
				path: '',
				loadChildren: () =>
					import('./modules/technical-settings/technical-settings.module').then(
						m => m.TechnicalSettingsModule,
					),
			},
			{
				path: 'landing',
				loadChildren: () =>
					import('./modules/technical-settings/technical-settings.module').then(
						m => m.TechnicalSettingsModule,
					),
			},
		],
	},
	{
		path: 'user-settings',
		component: UserSettingsLayoutComponent,
		canActivate: [AuthenticatedGuard],
		children: [
			{
				path: '',
				loadChildren: () =>
					import('./modules/user-settings/user-settings.module').then(m => m.UserSettingsModule),
			},
		],
	},
	{
		path: '',
		component: LandingPageLayoutComponent,
		children: [
			{
				path: '',
				loadChildren: () => import('./modules/landing-page/landing-page.module').then(m => m.LandingPageModule),
			},
		],
		pathMatch: 'full',
	},
	{ path: '**', component: PageNotFoundLayoutComponent },
];

@NgModule({
	imports: [
		AdminRoutingModule,
		RouterModule.forRoot(routes, {
			initialNavigation: 'enabled',
		}),
	],
	exports: [RouterModule],
})
export class AppRoutingModule {}
