import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SearchModule } from '../search/search.module';
import { InterviewsModule } from './interviews/interviews.module';
import { JobsBudgetVacanciesModule } from './jobs-budget-vacancies/jobs-budget-vacancies.module';
import { JobsRequestionsModule } from './jobs-requestions/jobs-requestions.module';
import { PublishedJobsModule } from './published-jobs/published-jobs.module';
import { SharedApplicantsModule } from './shared-applicants/shared-applicants.module';
import { JobsV2RoutingsModule } from './jobs-v2-routings.module';
import { ManPowerPlanModule } from '../../admin/man-power-plan/man-power-plan.module';
import { JobsRoutingsListComponent } from './jobs-routings-list/jobs-routings-list.component';
import { TranslateModule } from '@ngx-translate/core';
import { NgbNavModule } from '@ng-bootstrap/ng-bootstrap';

@NgModule({
	declarations: [JobsRoutingsListComponent],
	imports: [
		CommonModule,
		SearchModule,
		InterviewsModule,
		JobsBudgetVacanciesModule,
		JobsRequestionsModule,
		PublishedJobsModule,
		SharedApplicantsModule,
		JobsV2RoutingsModule,
		ManPowerPlanModule,
		TranslateModule,
		NgbNavModule,
	],
	exports: [],
})
export class JobsV2Module {}
