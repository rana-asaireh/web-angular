import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PublicPagesRoutingModule } from './public-pages-routing.module';
import { SharedModule } from '@shared/shared.module';
import { JobsModule } from '../job-seeker/jobs/jobs.module';
import { PublicJobsListComponent } from './public-jobs-list/public-jobs-list.component';
import { FillSurveyComponent } from './fill-survey/fill-survey.component';
import { SurveyBuilderModule } from '../admin/survey-builder/survey-builder.module';
import { QuickSharedApproveComponent } from './quick-shared-approve/quick-shared-approve.component';
import { SharedApproveUserInfoComponent } from './quick-shared-approve/components/shared-approve-user-info/shared-approve-user-info.component';

@NgModule({
	declarations: [
		PublicJobsListComponent,
		FillSurveyComponent,
		QuickSharedApproveComponent,
		SharedApproveUserInfoComponent,
	],
	imports: [CommonModule, PublicPagesRoutingModule, SharedModule, JobsModule, SurveyBuilderModule],
})
export class PublicPagesModule {}
