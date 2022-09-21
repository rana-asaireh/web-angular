import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AdminLayoutComponent } from 'src/app/layout/admin-layout/admin-layout.component';
import { InterviewsV2Component } from './interviews/components/interviews-v2/interviews-v2.component';
import { JobsBudgetVacanciesComponent } from './jobs-budget-vacancies/components/jobs-budget-vacancies/jobs-budget-vacancies.component';
import { JobsRequestionsV2Component } from './jobs-requestions/components/jobs-requestions-v2/jobs-requestions-v2.component';
import { PublishedJobsComponent } from './published-jobs/components/published-jobs/published-jobs.component';
import { SharedApplicantsComponent } from './shared-applicants/components/shared-applicants/shared-applicants.component';

const routes: Routes = [
	{
		path: 'v2',
		component: AdminLayoutComponent,
		children: [
			{
				path: 'interviews',
				component: InterviewsV2Component,
			},
			{
				path: 'budget-vacancies',
				component: JobsBudgetVacanciesComponent,
			},
			{
				path: 'jobs-requestions',
				component: JobsRequestionsV2Component,
			},
			{
				path: 'published-jobs',
				component: PublishedJobsComponent,
			},
			{
				path: 'shared-applicants',
				component: SharedApplicantsComponent,
			},
		],
	},
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class JobsV2RoutingsModule {}
