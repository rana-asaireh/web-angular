import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthenticatedGuard } from './guards/authenticated.guard';
import { AdminLayoutComponent } from './layout/admin-layout/admin-layout.component';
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
import { AuthLayoutComponent } from './layout/auth-layout/auth-layout.component';
import { FilesViewerComponent } from '@shared/components/files-viewer/files-viewer.component';
import { IsNotEmployerSystemGuard } from './modules/admin/guards/is-not-employer-system.guard';
import { IsSiteManagerGuard } from './app-guards/is-site-manager-guard/is-site-manager-guard.guard';
import { CareerFairGuard } from './app-guards/career-fair-guard/career-fair-guard.guard';
import { PrivacyComponent } from '@v2/static-pages/privacy/privacy.component';
import { TermsOfServiceComponent } from '@v2/static-pages/terms-of-service/terms-of-service.component';
import { InviewsGuard } from '@v2/inviews/guards/inviews.guard';
import { PermissionWarningComponent } from './modules/admin/permission-warning/permission-warning.component';
import { IsNotSiteManagerSystemGuard } from './app-guards/not-siteManager-system-guard/not-siteManager-system.guard';
import { IsDefaultSystemGuard } from './app-guards/Is-default-system-guard/Is-default-system-guard.guard';
import { KabiPioneersCampaignComponent } from '@v2/static-pages/kabi-pioneers-campaign/kabi-pioneers-campaign.component';
import { KabiGdpProgramComponent } from '@v2/static-pages/kabi-gdp-program/kabi-gdp-program.component';
import { TalentHubSubmissionComponent } from '@v2/static-pages/talent-hub-submission/talent-hub-submission.component';
// import { DelegationFeatureGuard } from './app-guards/delegation-feature.guard';
import { TalentHubEmployersComponent } from '@v2/static-pages/talent-hub-employers/talent-hub-employers.component';
import { PageNotFoundLayoutComponent } from './layout/page-not-found-layout/page-not-found-layout.component';
import { BannedCandidatesGuard } from '@modules/admin/banned-candidates/banned-candidates.guard';
import { NewVersionNavigationGuard } from '@new-version-app/guards/new-version-navigation-guard';
import { ScreenVisibilityGuard } from '@shared/guards/screen-visibility.guard';
import { SCREEN_KEYS } from '@shared/constants/screen-visibility';
import { HiringProgramGuard } from '@modules/v2/hiring-program/guards/hiring-program.guard';

const routes: Routes = [
	{
		path: 'viewer',
		component: FilesViewerComponent,
		canActivate: [AuthenticatedGuard],
	},
	{
		path: 'auth',
		component: AuthLayoutComponent,
		children: [{ path: '', loadChildren: () => import('./modules/auth/auth.module').then(m => m.AuthModule) }],
	},
	{
		path: 'privacy',
		component: AuthLayoutComponent,
		children: [{ path: '', component: PrivacyComponent }],
	},
	{
		path: 'terms-and-conditions',
		component: AuthLayoutComponent,
		children: [{ path: '', component: TermsOfServiceComponent }],
	},
	{
		path: 'kabi-pioneers',
		component: AuthLayoutComponent,
		children: [{ path: '', component: KabiPioneersCampaignComponent }],
	},
	{
		path: 'kabi-gdp',
		component: AuthLayoutComponent,
		children: [{ path: '', component: KabiGdpProgramComponent }],
	},
	{
		path: 'talent-hub',
		children: [
			{
				path: '',
				component: TalentHubSubmissionComponent,
			},
		],
	},
	{
		path: 'employers',
		component: TalentHubEmployersComponent,
	},
	{
		path: 'admin',
		component: AdminLayoutComponent,
		canActivate: [AuthenticatedGuard, IsAdminGuard],
		children: [
			{
				path: 'dashboard',
				loadChildren: () =>
					import('./modules/v2/dashboard-v2/dashboard-v2.module').then(m => m.DashboardV2Module),
				canActivate: [ScreenVisibilityGuard],
				data: { screenKey: SCREEN_KEYS.DASHBOARD },
			},
			{
				path: 'users',
				loadChildren: () => import('./modules/admin/users/users.module').then(m => m.UsersModule),
				canActivate: [ScreenVisibilityGuard],
				data: { screenKey: SCREEN_KEYS.SETTINGS },
			},

			{
				path: 'access-requests',
				canActivate: [NewVersionNavigationGuard, ScreenVisibilityGuard],
				loadChildren: () =>
					import('src/app/modules/v2/admin-access-requests/admin-access-requests.module').then(
						m => m.AdminAccessRequestsModule,
					),
				data: { screenKey: SCREEN_KEYS.SETTINGS },
			},
			{
				path: 'hiring-program',
				canActivate: [HiringProgramGuard, ScreenVisibilityGuard],
				data: { screenKey: SCREEN_KEYS.SETTINGS },
				loadChildren: () =>
					import('./modules/v2/hiring-program/hiring-program.module').then(m => m.HiringProgramModule),
			},
			{
				path: 'roles',
				loadChildren: () => import('./modules/admin/roles/roles.module').then(m => m.RolesModule),
				canActivate: [ScreenVisibilityGuard],
				data: { screenKey: SCREEN_KEYS.SETTINGS },
			},
			{
				path: 'dropdown-values',
				loadChildren: () =>
					import('./modules/admin/dropdown-values/dropdown-values.module').then(m => m.DropdownValuesModule),
				canActivate: [IsNotEmployerSystemGuard, ScreenVisibilityGuard],
				data: { screenKey: SCREEN_KEYS.SETTINGS },
			},
			{
				path: 'settings',
				loadChildren: () => import('./modules/admin/settings/settings.module').then(m => m.SettingsModule),
				canActivate: [ScreenVisibilityGuard],
				data: { screenKey: SCREEN_KEYS.SETTINGS },
			},
			{
				path: 'org-structure',
				loadChildren: () =>
					import('./modules/admin/org-structure/org-structure.module').then(m => m.OrgStructureModule),
				canActivate: [ScreenVisibilityGuard],
				data: { screenKey: SCREEN_KEYS.SETTINGS },
			},
			{
				path: 'evaluation-form',
				loadChildren: () =>
					import('./modules/admin/evaluation-form/evaluation-form.module').then(m => m.EvaluationFormModule),
				canActivate: [ScreenVisibilityGuard],
				data: { screenKey: SCREEN_KEYS.SETTINGS },
			},
			{
				path: 'inviews',
				loadChildren: () => import('./modules/v2/inviews/inviews.module').then(m => m.InviewsModule),
				canActivate: [InviewsGuard, ScreenVisibilityGuard],
				data: { screenKey: SCREEN_KEYS.SETTINGS },
			},
			{
				path: 'survey-builder',
				loadChildren: () =>
					import('./modules/admin/survey-builder/survey-builder.module').then(m => m.SurveyBuilderModule),
				canActivate: [ScreenVisibilityGuard],
				data: { screenKey: SCREEN_KEYS.SETTINGS },
			},
			{
				path: 'offer-settings',
				loadChildren: () =>
					import('./modules/admin/offer-settings/offer-settings.module').then(m => m.OfferSettingsModule),
				canActivate: [ScreenVisibilityGuard],
				data: { screenKey: SCREEN_KEYS.SETTINGS },
			},
			{
				path: 'alert-templates',
				loadChildren: () =>
					import('./modules/admin/alert-templates/alert-templates.module').then(m => m.AlertTemplatesModule),
				canActivate: [IsNotEmployerSystemGuard, ScreenVisibilityGuard],
				data: { screenKey: SCREEN_KEYS.SETTINGS },
			},
			{
				path: 'job-templates',
				loadChildren: () =>
					import('./modules/admin/job-templates/job-templates.module').then(m => m.JobTemplatesModule),
				canActivate: [IsNotSiteManagerSystemGuard, ScreenVisibilityGuard],
				data: { screenKey: SCREEN_KEYS.SETTINGS },
			},
			{
				path: 'stages-builder',
				loadChildren: () =>
					import('./modules/admin/stages-builder/stages-builder.module').then(m => m.StagesBuilderModule),
				canActivate: [ScreenVisibilityGuard],
				data: { screenKey: SCREEN_KEYS.SETTINGS },
			},
			{
				path: 'man-power-plan',
				loadChildren: () =>
					import('./modules/admin/man-power-plan/man-power-plan.module').then(m => m.ManPowerPlanModule),
				canActivate: [IsNotSiteManagerSystemGuard, ScreenVisibilityGuard],
				data: { screenKey: SCREEN_KEYS.JOB },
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
				canActivate: [ScreenVisibilityGuard],
				data: { screenKey: SCREEN_KEYS.SETTINGS },
			},
			{
				path: 'reminders',
				loadChildren: () => import('./modules/v2/reminder-v2/reminder-v2.module').then(m => m.RemindersModule),
				canActivate: [IsNotEmployerSystemGuard, ScreenVisibilityGuard],
				data: { screenKey: SCREEN_KEYS.SETTINGS },
			},
			{
				path: 'job-extra-fields',
				loadChildren: () =>
					import('./modules/admin/job-extra-fields/job-extra-fields.module').then(
						m => m.JobExtraFieldsModule,
					),
				canActivate: [ScreenVisibilityGuard],
				data: { screenKey: SCREEN_KEYS.SETTINGS },
			},
			{
				path: 'exportable-fields',
				loadChildren: () =>
					import('./modules/admin/exportable-fields/exportable-fields.module').then(
						m => m.JobExportableFieldsModule,
					),
				canActivate: [ScreenVisibilityGuard],
				data: { screenKey: SCREEN_KEYS.SETTINGS },
			},
			{
				path: 'dictionary',
				loadChildren: () =>
					import('./modules/admin/dictionary/dictionary.module').then(m => m.DictionaryModule),
				canActivate: [IsAdminGuard, IsNotEmployerSystemGuard, ScreenVisibilityGuard],
				data: { screenKey: SCREEN_KEYS.SETTINGS },
			},
			{
				path: 'agency',
				loadChildren: () => import('./modules/agency/agency.module').then(m => m.AgencyModule),
				canActivate: [IsDefaultSystemGuard, ScreenVisibilityGuard],
				data: { screenKey: SCREEN_KEYS.AGENCIES },
			},
			{
				path: 'visa-management',
				loadChildren: () =>
					import('./modules/admin/visa-management/visa-management.module').then(m => m.VisaManagementModule),
				canActivate: [ScreenVisibilityGuard],
				data: { screenKey: SCREEN_KEYS.SETTINGS },
			},
			{
				path: 'internal-database',
				loadChildren: () =>
					import('./modules/admin/internal-database/internal-database.module').then(
						m => m.InternalDatabaseModule,
					),
			},
			{
				path: 'internal-data-hub',
				loadChildren: () =>
					import('./modules/v2/internal-data-hub/internal-data-hub.module').then(
						m => m.InternalDataHubModule,
					),
			},
			{
				path: 'dynamic-documents',
				loadChildren: () =>
					import('./modules/admin/dynamic-document/dynamic-documents.module').then(
						m => m.DynamicDocumentsModule,
					),
				canActivate: [ScreenVisibilityGuard],
				data: { screenKey: SCREEN_KEYS.SETTINGS },
			},
			{
				path: 'assessment-builder',
				loadChildren: () =>
					import('./modules/admin/assessment-builder/assessment-builder.module').then(
						m => m.AssessmentBuilderModule,
					),
				canActivate: [ScreenVisibilityGuard],
				data: { screenKey: SCREEN_KEYS.SETTINGS },
			},
			{
				path: 'sorting-criteria',
				loadChildren: () =>
					import('./modules/admin/sorting-criteria/sorting-criteria.module').then(
						m => m.SortingCriteriaModule,
					),
				canActivate: [ScreenVisibilityGuard],
				data: { screenKey: SCREEN_KEYS.SETTINGS },
			},
			{
				path: 'audit-log',
				loadChildren: () => import('./modules/admin/audit-log/audit-log.module').then(m => m.AuditLogModule),
				canActivate: [IsNotEmployerSystemGuard, ScreenVisibilityGuard],
				data: { screenKey: SCREEN_KEYS.SETTINGS },
			},
			{
				path: 'career-fair-events',
				loadChildren: () => import('./modules/v2/career-fair/career-fair.module').then(m => m.CareerFairModule),
				canActivate: [CareerFairGuard],
			},
			{
				path: 'banned-candidates',
				loadChildren: () =>
					import('./modules/admin/banned-candidates/banned-candidates.module').then(
						m => m.BannedCandidatesModule,
					),
				canActivate: [BannedCandidatesGuard, ScreenVisibilityGuard],
				data: { screenKey: SCREEN_KEYS.SETTINGS },
			},
			{
				path: 'multi-employer',
				loadChildren: () =>
					import('./modules/v2/multi-Employer/multi-employer.module').then(m => m.MultiEmployerModule),
				canActivate: [IsSiteManagerGuard],
			},
			{
				path: 'extra-fields',
				loadChildren: () =>
					import('./modules/v2/extra-fields-v2/extra-fields-v2.module').then(m => m.ExtraFieldsV2Module),
				canActivate: [IsNotEmployerSystemGuard, ScreenVisibilityGuard],
				data: { screenKey: SCREEN_KEYS.SETTINGS },
			},
			// TODO:Delegation Transactions
			// {
			// 	path: 'delegation-transactions',
			// 	loadChildren: () =>
			// 		import('./modules/v2/delegation/delegation-transactions.module').then(
			// 			m => m.DelegationTransactionsModule,
			// 		),
			// 	canActivate: [DelegationFeatureGuard, false],
			// },

			{
				path: 'job-settings',
				loadChildren: () =>
					import('./modules/v2/jobs-v2/job-settings/job-settings.module').then(m => m.JobSettingsModule),
				canActivate: [ScreenVisibilityGuard],
				data: { screenKey: SCREEN_KEYS.SETTINGS },
			},
			{
				path: 'no-permission',
				component: PermissionWarningComponent,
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
		canActivate: [AuthenticatedGuard, IsAgencyGuard, IsDefaultSystemGuard],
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
			{
				path: 'email-log',
				loadChildren: () =>
					import('./modules/technical-settings/email-log/email-log.module').then(m => m.EmailLogModule),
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
			initialNavigation: 'disabled',
			scrollPositionRestoration: 'enabled',
			scrollOffset: [0, 0],
			/**
			 * paramsInheritanceStrategy: Defines how the router merges route parameters, data, and resolved data
			 * from parent routes to child routes.
			 *
			 * Options:
			 * - 'emptyOnly' (default): Child routes inherit params/data only when they have an empty path (path: '').
			 * - 'always': Child routes ALWAYS inherit params/data from all ancestor routes.
			 *
			 * With 'always', any component can access parent route parameters directly via ActivatedRoute
			 * without needing to traverse the route tree manually using parent.params.
			 *
			 * Example: For route '/admin/users/:userId/details/:detailId'
			 * - The 'details' component can access both :userId and :detailId from its ActivatedRoute.snapshot.params
			 *
			 * @see https://angular.io/api/router/ExtraOptions#paramsInheritanceStrategy
			 */
			paramsInheritanceStrategy: 'always',
		}),
	],
	exports: [RouterModule],
})
export class AppRoutingModule {}
