import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
//import { JobPostsListComponent } from './job-posts-list/job-posts-list.component';
import { JobPostDetailsPageComponent } from './job-posts-list/job-post-details-page/job-post-details-page.component';
import { JobSubmitComponent } from './job-posts-list/job-submit/job-submit/job-submit.component';
import { JobDetailsComponent } from '../../job-seeker/jobs/job-details/job-details.component';
import { JobTabsGuard } from './job-posts-list/guards/job-tabs.guard';
import { JobCreateGuard } from './job-posts-list/job-submit/guards/job-create.guard';
import { JobUpdateGuard } from './job-posts-list/job-submit/guards/job-update.guard';
import { JobsRoutingsListComponent } from '../../v2/jobs/jobs-routings-list/jobs-routings-list.component';
import { JobsBudgetVacanciesComponent } from '../../v2/jobs/jobs-budget-vacancies/components/jobs-budget-vacancies/jobs-budget-vacancies.component';
import { JobsRequestionsV2Component } from '../../v2/jobs/jobs-requestions/components/jobs-requestions-v2/jobs-requestions-v2.component';
import { PublishedJobsComponent } from '../../v2/jobs/published-jobs/components/published-jobs/published-jobs.component';
import { InterviewsV2Component } from '../../v2/jobs/interviews/components/interviews-v2/interviews-v2.component';
import { SharedApplicantsComponent } from '../../v2/jobs/shared-applicants/components/shared-applicants/shared-applicants.component';
import { SharedApplicationsListComponent } from './job-posts-list/shared-applications-list/shared-applications-list.component';
import { SharedOfferActionsListComponent } from '../talent-acquisition/application-page/application-sub-stages/application-hiring-process/offer-action-form/shared-offer-actions-list/shared-offer-actions-list.component';

const routes: Routes = [
	{
		path: '',
		component: JobsRoutingsListComponent,
		canActivate: [JobTabsGuard],
		children: [
			{ path: '', component: JobsBudgetVacanciesComponent },
			{ path: 'budget-vacancies', component: JobsBudgetVacanciesComponent },
			{ path: 'jobs-requestions', component: JobsRequestionsV2Component },
			{ path: 'published-jobs', component: PublishedJobsComponent },
			{ path: 'interviews', component: InterviewsV2Component },
			{ path: 'shared-profiles', component: SharedApplicationsListComponent },
			{ path: 'shared-offers', component: SharedOfferActionsListComponent },
			{ path: 'shared-applicants', component: SharedApplicantsComponent },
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
