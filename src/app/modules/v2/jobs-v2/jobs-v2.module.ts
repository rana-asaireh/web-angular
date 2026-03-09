import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SearchV2Module } from '@v2/search/search-v2.module';
import { InterviewsV2Module } from './interviews/interviews-v2.module';
import { JobsBudgetVacanciesV2Module } from './jobs-budget-vacancies/jobs-budget-vacancies-v2.module';
import { ManPowerPlanModule } from '../../admin/man-power-plan/man-power-plan.module';
import { JobsRoutingListComponent } from './jobs-routing-list/jobs-routing-list.component';
import { TranslateModule } from '@ngx-translate/core';
import { NgbCollapseModule, NgbNavModule, NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import { RouterModule } from '@angular/router';
import { JobsRequestionsV2Module } from './jobs-requestions/jobs-requestions-v2.module';
import { PublishedJobsV2Module } from './published-jobs/published-jobs-v2.module';
import { StagesV2Component } from './stages-v2/stages-v2.component';
import { CourseStagesV2Component } from './course-stages-v2/course-stages-v2.component';
import { SharedModule } from '@shared/shared.module';
import { TalentAcquisitionModule } from '../../admin/talent-acquisition/talent-acquisition.module';
import { AllJobsV2Component } from './all-jobs-v2/all-jobs-v2.component';
import { JobsModule } from '../../job-seeker/jobs/jobs.module';
import { MyJobsV2Component } from './my-jobs-v2/my-jobs-v2.component';
import { JobSeekerModule } from '../../job-seeker/job-seeker.module';
import { JobsSharedOffersV2Module } from './jobs-shared-offers/jobs-shared-offers-v2.module';
import { AiCvParsingModule } from '@v2/ai-cv-parsing/ai-cv-parsing.module';
import { JobSubmitV2Module } from '@v2/jobs-v2/job-submit-v2/job-submit-v2.module';
import { ReferredCandidatesComponent } from '@modules/job-seeker/jobs/referred-candidates/referred-candidates.component';
import { CancelJobPostModalComponent } from './job-actions/cancel-job-post-modal/cancel-job-post-modal.component';
import { MyCoursesComponent } from './my-courses/my-courses.component';

@NgModule({
	declarations: [
		JobsRoutingListComponent,
		StagesV2Component,
		CourseStagesV2Component,
		AllJobsV2Component,
		MyJobsV2Component,
		ReferredCandidatesComponent,
		CancelJobPostModalComponent,
		MyCoursesComponent,
	],
	imports: [
		CommonModule,
		SearchV2Module,
		InterviewsV2Module,
		JobsBudgetVacanciesV2Module,
		JobsRequestionsV2Module,
		PublishedJobsV2Module,
		ManPowerPlanModule,
		JobsModule,
		TranslateModule,
		NgbNavModule,
		RouterModule,
		SharedModule,
		TalentAcquisitionModule,
		JobSeekerModule,
		JobsSharedOffersV2Module,
		NgbTooltipModule,
		NgbCollapseModule,
		AiCvParsingModule,
		JobSubmitV2Module,
	],
	exports: [AllJobsV2Component],
})
export class JobsV2Module {}
