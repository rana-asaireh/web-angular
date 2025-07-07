import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { SharedModule } from '@shared/shared.module';
import { BannedCandidatesRoutingModule } from './banned-candidate-routing.module';
import { BannedCandidatesComponent } from './banned-candidates.component';
import { BannedCandidateModalComponent } from './banned-candidate-modal/banned-candidate-modal.component';

@NgModule({
	declarations: [BannedCandidatesComponent, BannedCandidateModalComponent],
	imports: [CommonModule, RouterModule, SharedModule, ReactiveFormsModule, BannedCandidatesRoutingModule],
})
export class BannedCandidatesModule {}
