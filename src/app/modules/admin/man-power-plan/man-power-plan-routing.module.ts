import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { JobPostDetailsPageComponent } from './job-posts-list/job-post-details-page/job-post-details-page.component';
import { JobSubmitComponent } from './job-posts-list/job-submit/job-submit/job-submit.component';
import { JobDetailsComponent } from '../../job-seeker/jobs/job-details/job-details.component';
import { JobTabsGuard } from './job-posts-list/guards/job-tabs.guard';
import { JobCreateGuard } from './job-posts-list/job-submit/guards/job-create.guard';
import { JobUpdateGuard } from './job-posts-list/job-submit/guards/job-update.guard';
import { SharedApplicationsListComponent } from './job-posts-list/shared-applications-list/shared-applications-list.component';
import { SharedOfferActionsListComponent } from '../talent-acquisition/application-page/application-sub-stages/application-hiring-process/offer-action-form/shared-offer-actions-list/shared-offer-actions-list.component';
import { JobsBudgetVacanciesV2Component } from '@v2/jobs-v2/jobs-budget-vacancies/components/jobs-budget-vacancies-v2/jobs-budget-vacancies-v2.component';
import { JobsRoutingListComponent } from '@v2/jobs-v2/jobs-routing-list/jobs-routing-list.component';
import { JobsRequisitionsV2Component } from '@v2/jobs-v2/jobs-requestions/components/jobs-requisitions-v2/jobs-requisitions-v2.component';
import { PublishedPostWrapperV2Component } from '@v2/jobs-v2/published-jobs/components/published-post-wrapper-v2/published-post-wrapper-v2.component';
import { ScheduledInterviewsV2Component } from '@v2/jobs-v2/interviews/components/scheduled-interviews-v2/scheduled-interviews-v2.component';
import { AdvancedSharedApplicantsV2Component } from '@v2/jobs-v2/shared-applicants/components/advanced-shared-applicants-v2/advanced-shared-applicants-v2.component';

const routes: Routes = [
	{
		path: '',
		component: JobsRoutingListComponent,
		canActivate: [JobTabsGuard],
		children: [
			{ path: '', component: JobsBudgetVacanciesV2Component },
			{ path: 'budget-vacancies', component: JobsBudgetVacanciesV2Component },
			{ path: 'budget-vacancies/:page', component: JobsBudgetVacanciesV2Component },
			{ path: 'jobs-requisitions', component: JobsRequisitionsV2Component },
			{ path: 'jobs-requisitions/:page', component: JobsRequisitionsV2Component },
			{ path: 'published-jobs', component: PublishedPostWrapperV2Component },
			{ path: 'published-jobs/:page', component: PublishedPostWrapperV2Component },
			{ path: 'interviews', component: ScheduledInterviewsV2Component },
			{ path: 'interviews/:page', component: ScheduledInterviewsV2Component },
			{ path: 'shared-profiles', component: SharedApplicationsListComponent },
			{ path: 'shared-profiles/:page', component: SharedApplicationsListComponent },
			{ path: 'shared-offers', component: SharedOfferActionsListComponent },
			{ path: 'shared-offers/:page', component: SharedOfferActionsListComponent },
			{ path: 'shared-applicants', component: AdvancedSharedApplicantsV2Component },
			{ path: 'shared-applicants/:page', component: AdvancedSharedApplicantsV2Component },
			{ path: ':page', component: JobsBudgetVacanciesV2Component },
		],
	},
	{ path: 'add-vacancy', component: JobSubmitComponent, canActivate: [JobCreateGuard] },
	{ path: 'edit-vacancy/:id', component: JobSubmitComponent, canActivate: [JobUpdateGuard] },
	{ path: 'details', component: JobPostDetailsPageComponent },
	{ path: 'job-details/:id', component: JobDetailsComponent },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class ManPowerPlanRoutingModule {}
