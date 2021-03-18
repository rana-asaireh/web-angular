import { JobSeekerModule } from './../../job-seeker/job-seeker.module';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { TalentAcquisitionRoutingModule } from './talent-acquisition-routing.module';
import { StagesComponent } from './stages/stages.component';
import { StagesListComponent } from './stages/stages-list/stages-list.component';
import { SharedModule } from '@shared/shared.module';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { ApplicationPageComponent } from './application-page/application-page.component';
import { ApplicationStagesComponent } from './application-page/application-stages/application-stages.component';
import { ApplicationSubStagesComponent } from './application-page/application-sub-stages/application-sub-stages.component';
import { ApplicationGeneralInformationComponent } from './application-page/application-general-information/application-general-information.component';
import { ProfileSubStageComponent } from './application-page/application-sub-stages/profile-sub-stage/profile-sub-stage.component';
import { HiringProcessSubStageComponent } from './application-page/application-sub-stages/hiring-process-sub-stage/hiring-process-sub-stage.component';
import { ProcessLogsSubStageComponent } from './application-page/application-sub-stages/process-logs-sub-stage/process-logs-sub-stage.component';
import { TeamFeedsSubStageComponent } from './application-page/application-sub-stages/team-feeds-sub-stage/team-feeds-sub-stage.component';
import { RatingSubStageComponent } from './application-page/application-sub-stages/rating-sub-stage/rating-sub-stage.component';
import { ApplicantCardComponent } from './stages/applicant-card/applicant-card.component';
import { ApplicantActionsListComponent } from './stages/applicant-card/applicant-actions-list/applicant-actions-list.component';
import { RatingModalComponent } from './stages/action-modals/rating-modal/rating-modal.component';
import { ProfileVideoModalComponent } from './stages/action-modals/profile-video-modal/profile-video-modal.component';
import { TagsModalComponent } from './stages/action-modals/tags-modal/tags-modal.component';
import { AddToFolderModalComponent } from './stages/action-modals/add-to-folder-modal/add-to-folder-modal.component';
import { ShortToJobModalComponent } from './stages/action-modals/short-to-job-modal/short-to-job-modal.component';
import { NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import { ReactiveFormsModule } from '@angular/forms';
import { TalentAcquisitionFiltersComponent } from './talent-acquisition-filters/talent-acquisition-filters.component';
import { FoldersComponent } from './folders/folders.component';
import { ApplicantMainInfoComponent } from './components/applicant-main-info/applicant-main-info.component';

@NgModule({
	declarations: [
		StagesComponent,
		StagesListComponent,
		ApplicationPageComponent,
		ApplicationStagesComponent,
		ApplicationSubStagesComponent,
		ApplicationGeneralInformationComponent,
		ProfileSubStageComponent,
		HiringProcessSubStageComponent,
		ProcessLogsSubStageComponent,
		TeamFeedsSubStageComponent,
		RatingSubStageComponent,
		ApplicantCardComponent,
		ApplicantActionsListComponent,
		RatingModalComponent,
		ProfileVideoModalComponent,
		TagsModalComponent,
		AddToFolderModalComponent,
		ShortToJobModalComponent,
		TalentAcquisitionFiltersComponent,
		FoldersComponent,
		ApplicantMainInfoComponent,
	],
	imports: [
		CommonModule,
		TalentAcquisitionRoutingModule,
		SharedModule,
		JobSeekerModule,
		NgbModule,
		NgbTooltipModule,
		ReactiveFormsModule,
	],
})
export class TalentAcquisitionModule {}
