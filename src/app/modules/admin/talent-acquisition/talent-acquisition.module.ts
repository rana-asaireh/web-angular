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
	],
	imports: [CommonModule, TalentAcquisitionRoutingModule, SharedModule, JobSeekerModule, NgbModule],
})
export class TalentAcquisitionModule {}
