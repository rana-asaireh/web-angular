import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SearchV2Module } from '@v2/search/search-v2.module';
import { InterviewsV2Module } from './interviews/interviews-v2.module';
import { JobsBudgetVacanciesV2Module } from './jobs-budget-vacancies/jobs-budget-vacancies-v2.module';
import { SharedApplicantsV2Module } from './shared-applicants/shared-applicants-v2.module';
import { ManPowerPlanModule } from '../../admin/man-power-plan/man-power-plan.module';
import { JobsRoutingsListComponent } from './jobs-routings-list/jobs-routings-list.component';
import { TranslateModule } from '@ngx-translate/core';
import { NgbNavModule } from '@ng-bootstrap/ng-bootstrap';
import { RouterModule } from '@angular/router';
import { JobsRequestionsV2Module } from './jobs-requestions/jobs-requestions-v2.module';
import { PublishedJobsV2Module } from './published-jobs/published-jobs-v2.module';
import { StagesV2Component } from './stages-v2/stages-v2.component';
import { SharedModule } from '@shared/shared.module';
import { TalentAcquisitionModule } from '../../admin/talent-acquisition/talent-acquisition.module';

@NgModule({
	declarations: [JobsRoutingsListComponent, StagesV2Component],
	imports: [
		CommonModule,
		SearchV2Module,
		InterviewsV2Module,
		JobsBudgetVacanciesV2Module,
		JobsRequestionsV2Module,
		PublishedJobsV2Module,
		SharedApplicantsV2Module,
		ManPowerPlanModule,
		TranslateModule,
		NgbNavModule,
		RouterModule,
		SharedModule,
		TalentAcquisitionModule,
	],
	exports: [],
})
export class JobsV2Module {}
