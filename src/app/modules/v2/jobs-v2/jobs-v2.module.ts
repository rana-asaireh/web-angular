import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SearchV2Module } from '@v2/search/search-v2.module';
import { InterviewsV2Module } from './interviews/interviews-v2.module';
import { JobsBudgetVacanciesV2Module } from './jobs-budget-vacancies/jobs-budget-vacancies-v2.module';
import { SharedApplicantsV2Module } from './shared-applicants/shared-applicants-v2.module';
import { ManPowerPlanModule } from '../../admin/man-power-plan/man-power-plan.module';
import { JobsRoutingListComponent } from './jobs-routing-list/jobs-routing-list.component';
import { TranslateModule } from '@ngx-translate/core';
import { NgbNavModule } from '@ng-bootstrap/ng-bootstrap';
import { RouterModule } from '@angular/router';
import { JobsRequestionsV2Module } from './jobs-requestions/jobs-requestions-v2.module';
import { PublishedJobsV2Module } from './published-jobs/published-jobs-v2.module';
import { StagesV2Component } from './stages-v2/stages-v2.component';
import { SharedModule } from '@shared/shared.module';
import { TalentAcquisitionModule } from '../../admin/talent-acquisition/talent-acquisition.module';
import { AllJobsV2Component } from './all-jobs-v2/all-jobs-v2.component';
import { JobsModule } from '../../job-seeker/jobs/jobs.module';
import { MyJobsV2Component } from './my-jobs-v2/my-jobs-v2.component';
import { SharedOfferActionsListV2Component } from './shared-offer-actions-list-v2/shared-offer-actions-list-v2.component';
import { SharedOfferActionsModalV2Component } from './shared-offer-actions-list-v2/shared-offer-actions-modal-v2/shared-offer-actions-modal-v2.component';
import { SharedOfferActionItemV2Component } from './shared-offer-actions-list-v2/shared-offer-action-item-v2/shared-offer-action-item-v2.component';

@NgModule({
	declarations: [
		JobsRoutingListComponent,
		StagesV2Component,
		AllJobsV2Component,
		MyJobsV2Component,
		SharedOfferActionsListV2Component,
		SharedOfferActionItemV2Component,
		SharedOfferActionsModalV2Component,
	],
	imports: [
		CommonModule,
		SearchV2Module,
		InterviewsV2Module,
		JobsBudgetVacanciesV2Module,
		JobsRequestionsV2Module,
		PublishedJobsV2Module,
		SharedApplicantsV2Module,
		ManPowerPlanModule,
		JobsModule,
		TranslateModule,
		NgbNavModule,
		RouterModule,
		SharedModule,
		TalentAcquisitionModule,
	],
	exports: [AllJobsV2Component, SharedOfferActionsModalV2Component, SharedOfferActionItemV2Component],
})
export class JobsV2Module {}
