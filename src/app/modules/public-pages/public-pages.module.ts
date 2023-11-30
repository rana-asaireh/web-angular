import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PublicPagesRoutingModule } from './public-pages-routing.module';
import { SharedModule } from '@shared/shared.module';
import { JobsModule } from '../job-seeker/jobs/jobs.module';
import { FillSurveyComponent } from './fill-survey/fill-survey.component';
import { SurveyBuilderModule } from '../admin/survey-builder/survey-builder.module';
import { QuickSharedApproveComponent } from './quick-shared-approve/quick-shared-approve.component';
import { SharedApproveUserInfoComponent } from './quick-shared-approve/components/shared-approve-user-info/shared-approve-user-info.component';
import { SharedApproveJobInfoComponent } from './quick-shared-approve/components/shared-approve-job-info/shared-approve-job-info.component';
import { SharedApproveOfferInfoComponent } from './quick-shared-approve/components/shared-approve-offer-info/shared-approve-offer-info.component';
import { SharedActionDataComponent } from './quick-shared-approve/components/shared-action-data/shared-action-data.component';
import { SharedApprverApproverInfoComponent } from './quick-shared-approve/components/shared-approve-approver-info/shared-approve-approver-info.component';
import { JobsV2Module } from '@v2/jobs-v2/jobs-v2.module';
import { CareerFairEventRegistrationComponent } from './career-fair-event-registration/career-fair-event-registration.component';
import { NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import { PublicAllJobsComponent } from './public-all-jobs/public-all-jobs.component';
import { SharedApproveProfileInfoComponent } from './quick-shared-approve/components/shared-approve-profile-info/shared-approve-profile-info.component';
import { ProfileV2Module } from '@v2/profile-v2/profile-v2.module';

@NgModule({
	declarations: [
		FillSurveyComponent,
		QuickSharedApproveComponent,
		SharedApproveUserInfoComponent,
		SharedApproveJobInfoComponent,
		SharedApproveOfferInfoComponent,
		SharedActionDataComponent,
		SharedApprverApproverInfoComponent,
		CareerFairEventRegistrationComponent,
		PublicAllJobsComponent,
		SharedApproveProfileInfoComponent,
	],
	imports: [
		CommonModule,
		PublicPagesRoutingModule,
		JobsV2Module,
		SharedModule,
		JobsModule,
		SurveyBuilderModule,
		NgbTooltipModule,
		ProfileV2Module,
	],
})
export class PublicPagesModule {}
