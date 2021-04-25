import { TalentAcquisitionModule } from './../talent-acquisition/talent-acquisition.module';
import { SharedModule } from '@shared/shared.module';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { CandidateSearchRoutingModule } from './candidate-search-routing.module';
import { CandidatesListComponent } from './candidates-list/candidates-list.component';
import { CandidateProfileComponent } from './candidate-profile/candidate-profile.component';
import { JobSeekerModule } from '../../job-seeker/job-seeker.module';

@NgModule({
	declarations: [CandidatesListComponent, CandidateProfileComponent],
	imports: [CommonModule, SharedModule, CandidateSearchRoutingModule, TalentAcquisitionModule, JobSeekerModule],
})
export class CandidateSearchModule {}
