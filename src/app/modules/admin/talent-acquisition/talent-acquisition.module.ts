import { JobSeekerModule } from './../../job-seeker/job-seeker.module';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { TalentAcquisitionRoutingModule } from './talent-acquisition-routing.module';
import { StagesComponent } from './stages/stages.component';
import { StagesListComponent } from './stages/stages-list/stages-list.component';
import { SharedModule } from '@shared/shared.module';
import { ApplicationPageComponent } from './application-page/application-page.component';
import { ApplicationStagesComponent } from './application-page/application-stages/application-stages.component';
import { ApplicationSubStagesComponent } from './application-page/application-sub-stages/application-sub-stages.component';
import { ApplicationGeneralInformationComponent } from './application-page/application-general-information/application-general-information.component';

@NgModule({
	declarations: [
		StagesComponent,
		StagesListComponent,
		ApplicationPageComponent,
		ApplicationStagesComponent,
		ApplicationSubStagesComponent,
		ApplicationGeneralInformationComponent,
	],
	imports: [CommonModule, TalentAcquisitionRoutingModule, SharedModule, JobSeekerModule],
})
export class TalentAcquisitionModule {}
