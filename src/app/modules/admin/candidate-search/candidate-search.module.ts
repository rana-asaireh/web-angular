import { TalentAcquisitionModule } from './../talent-acquisition/talent-acquisition.module';
import { SharedModule } from '@shared/shared.module';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { CandidateSearchRoutingModule } from './candidate-search-routing.module';
import { CandidatesListComponent } from './candidates-list/candidates-list.component';

@NgModule({
	declarations: [CandidatesListComponent],
	imports: [CommonModule, SharedModule, CandidateSearchRoutingModule, TalentAcquisitionModule],
})
export class CandidateSearchModule {}
