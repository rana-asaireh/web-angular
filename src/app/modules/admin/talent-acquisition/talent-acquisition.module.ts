import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { TalentAcquisitionRoutingModule } from './talent-acquisition-routing.module';
import { StagesComponent } from './stages/stages.component';
import { StagesListComponent } from './stages/stages-list/stages-list.component';
import { SharedModule } from '@shared/shared.module';
import { ApplicantCardComponent } from './stages/applicant-card/applicant-card.component';
import { ApplicantActionsListComponent } from './stages/applicant-card/applicant-actions-list/applicant-actions-list.component';
import { JobSeekerModule } from '../../job-seeker/job-seeker.module';

@NgModule({
	declarations: [StagesComponent, StagesListComponent, ApplicantCardComponent, ApplicantActionsListComponent],
	imports: [CommonModule, TalentAcquisitionRoutingModule, SharedModule, JobSeekerModule],
})
export class TalentAcquisitionModule {}
