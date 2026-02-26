import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { JobDetailsComponent } from '../../job-seeker/jobs/job-details/job-details.component';
import { JobTabsGuard } from './job-posts-list/guards/job-tabs.guard';
import { JobCreateGuard } from './job-posts-list/job-submit/guards/job-create.guard';
import { JobUpdateGuard } from './job-posts-list/job-submit/guards/job-update.guard';
import { JobsBudgetVacanciesV2Component } from '@v2/jobs-v2/jobs-budget-vacancies/components/jobs-budget-vacancies-v2/jobs-budget-vacancies-v2.component';
import { JobsRoutingListComponent } from '@v2/jobs-v2/jobs-routing-list/jobs-routing-list.component';
import { JobsRequisitionsV2Component } from '@v2/jobs-v2/jobs-requestions/components/jobs-requisitions-v2/jobs-requisitions-v2.component';
import { PublishedPostWrapperV2Component } from '@v2/jobs-v2/published-jobs/components/published-post-wrapper-v2/published-post-wrapper-v2.component';
import { InterviewsV2Component } from '@v2/jobs-v2/interviews/components/interviews-v2/interviews-v2.component';
import { AdvancedSharedApplicantsV2Component } from '@v2/applicant-v2/shared-applicants/components/advanced-shared-applicants-v2/shared-applicants/components/advanced-shared-applicants-v2/advanced-shared-applicants-v2.component';
import { JobDetailsV2Component } from '@v2/jobs-v2/job-details-v2/job-details-v2.component';
import { JobsSharedOffersListV2Component } from '@v2/jobs-v2/jobs-shared-offers/components/jobs-shared-offers-list-v2/jobs-shared-offers-list-v2.component';
import { JobSuggestGuard } from './job-posts-list/job-submit/guards/job-suggest.guard';
import { JobConvertGuard } from './job-posts-list/job-submit/guards/job-convert.guard';
import { ViewSharedProfilesGuard } from '@v2/jobs-v2/shared-profile-v2/guards/view-shared-profiles.guard';
import { SharedProfileV2Component } from '@v2/jobs-v2/shared-profile-v2/components/shared-profile-v2/shared-profile-v2.component';
import { SuggestionDateRequestListComponent } from '@v2/jobs-v2/interviews/components/suggestion-date-request/suggestion-date-request-list.component';
import { SuggestionDateRequestGuard } from './job-posts-list/guards/suggestion-date-request.guard';
import { JobSubmitV2Component } from '@v2/jobs-v2/job-submit-v2/components/job-submit-v2/job-submit-v2.component';
import { JobSubmitComponent } from './job-posts-list/job-submit/job-submit/job-submit.component';
import { JobsGuard } from './job-posts-list/guards/jobs.guard';
import { JobsBudgetVacancyApprovalV2Component } from '@v2/jobs-v2/jobs-budget-vacancies/components/jobs-budget-vacancy-approval-v2/jobs-budget-vacancy-approval-v2.component';
import { JobsRequisitionsGuard } from './job-posts-list/guards/job-requisitions.guard';
import { PendingInterviewsSchedulingComponent } from '@v2/jobs-v2/interviews/components/pending-interviews-scheduling/pending-interviews-scheduling.component';
import { PendingInterviewSchedulingGuard } from '@v2/jobs-v2/interviews/guards/pending-interview-scheduling.guard';
import { JobsBudgetVacancyApprovalGuard } from './job-posts-list/guards/job-budget-vacancy-approval.guard';
import { SHARED_APPLICANTS_STATUS } from '@shared/constants/stages';
import { SHARED_OFFERS_TYPES } from '@shared/constants/general';
import { PublishedJobsGuard } from '@modules/admin/man-power-plan/job-posts-list/guards/business-partner-jobs.guard';
import { ScreenVisibilityGuard } from '@shared/guards/screen-visibility.guard';
import { SCREEN_KEYS } from '@shared/constants/screen-visibility';

const routes: Routes = [
	{
		path: '',
		component: JobsRoutingListComponent,
		canActivate: [ScreenVisibilityGuard],
		data: { screenKey: SCREEN_KEYS.JOB },
		children: [
			{
				path: '',
				component: JobsBudgetVacanciesV2Component,
				canActivate: [JobTabsGuard, JobsGuard, ScreenVisibilityGuard],
				data: { screenKey: SCREEN_KEYS.JOB_SCREEN },
			},
			{
				path: 'budget-vacancies',
				component: JobsBudgetVacanciesV2Component,
				canActivate: [JobTabsGuard, JobsGuard, ScreenVisibilityGuard],
				data: { screenKey: SCREEN_KEYS.JOB_SCREEN },
			},
			{
				path: 'budget-vacancy-approval',
				component: JobsBudgetVacancyApprovalV2Component,
				canActivate: [JobsBudgetVacancyApprovalGuard, ScreenVisibilityGuard],
				data: { screenKey: SCREEN_KEYS.JOB_SCREEN },
			},
			{
				path: 'jobs-requisitions',
				component: JobsRequisitionsV2Component,
				canActivate: [JobTabsGuard, JobsRequisitionsGuard, ScreenVisibilityGuard],
				data: { screenKey: SCREEN_KEYS.JOB_SCREEN },
			},
			{
				path: 'published-jobs',
				component: PublishedPostWrapperV2Component,
				canActivate: [JobTabsGuard, PublishedJobsGuard, ScreenVisibilityGuard],
				data: { screenKey: SCREEN_KEYS.JOB_SCREEN },
			},
			{
				path: 'interviews/suggested-dates-request',
				component: SuggestionDateRequestListComponent,
				canActivate: [JobTabsGuard, SuggestionDateRequestGuard, ScreenVisibilityGuard],
				data: { screenKey: SCREEN_KEYS.INTERVIEWS_SCREEN },
			},
			{
				path: 'interviews/pending-interviews-scheduling',
				component: PendingInterviewsSchedulingComponent,
				canActivate: [PendingInterviewSchedulingGuard, ScreenVisibilityGuard],
				data: { screenKey: SCREEN_KEYS.INTERVIEWS_SCREEN },
			},
			{
				path: 'interviews/:interviewType',
				component: InterviewsV2Component,
				canActivate: [JobTabsGuard, ScreenVisibilityGuard],
				data: { screenKey: SCREEN_KEYS.INTERVIEWS_SCREEN },
			},

			{
				path: 'shared-profiles',
				component: SharedProfileV2Component,
				canActivate: [JobTabsGuard, ViewSharedProfilesGuard, ScreenVisibilityGuard],
				data: { screenKey: SCREEN_KEYS.SHARED_PROFILE_SCREEN },
			},
			{
				path: 'shared-offers',
				canActivate: [JobTabsGuard, ScreenVisibilityGuard],
				data: { screenKey: SCREEN_KEYS.SHARED_OFFERS_SCREEN },
				children: [
					{
						path: 'offer-requisitions',
						component: JobsSharedOffersListV2Component,
						data: { sharedType: SHARED_OFFERS_TYPES.OFFER_REQUISITION },
					},
					{
						path: 'with-candidates',
						component: JobsSharedOffersListV2Component,
						data: { sharedType: SHARED_OFFERS_TYPES.WITH_CANDIDATE },
					},
				],
			},
			{
				path: 'shared-applicants',
				canActivate: [JobTabsGuard, ScreenVisibilityGuard],
				data: { screenKey: SCREEN_KEYS.SHARED_APPLICANTS_SCREEN },
				children: [
					{
						path: 'pending',
						data: { checkListStatus: SHARED_APPLICANTS_STATUS.PENDING },
						component: AdvancedSharedApplicantsV2Component,
					},
					{
						path: 'completed',
						data: { checkListStatus: SHARED_APPLICANTS_STATUS.COMPLETED },
						component: AdvancedSharedApplicantsV2Component,
					},
				],
			},
		],
	},

	{
		path: 'add-vacancy',
		component: JobSubmitComponent,
		canActivate: [JobSuggestGuard, ScreenVisibilityGuard],
		data: { screenKey: SCREEN_KEYS.JOB_SCREEN },
	},
	{
		path: 'edit-vacancy/:id',
		component: JobSubmitComponent,
		canActivate: [JobUpdateGuard, ScreenVisibilityGuard],
		data: { screenKey: SCREEN_KEYS.JOB_SCREEN },
	},
	{
		path: 'suggest-vacancy',
		component: JobSubmitComponent,
		canActivate: [JobSuggestGuard, ScreenVisibilityGuard],
		data: { screenKey: SCREEN_KEYS.JOB_SCREEN },
	},
	{
		path: 'suggest-vacancy/:id',
		component: JobSubmitComponent,
		canActivate: [JobUpdateGuard, ScreenVisibilityGuard],
		data: { screenKey: SCREEN_KEYS.JOB_SCREEN },
	},

	{ path: 'details', component: JobDetailsV2Component },
	{ path: 'job-details/:id', component: JobDetailsComponent },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class ManPowerPlanRoutingModule {}
