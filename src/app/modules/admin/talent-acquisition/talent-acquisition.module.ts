import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { TalentAcquisitionRoutingModule } from './talent-acquisition-routing.module';
import { StagesComponent } from './stages/stages.component';
import { StagesListComponent } from './stages/stages-list/stages-list.component';
import { SharedModule } from '@shared/shared.module';
import { ApplicantCardComponent } from './stages/applicant-card/applicant-card.component';
import { ApplicantActionsListComponent } from './stages/applicant-card/applicant-actions-list/applicant-actions-list.component';
import { JobSeekerModule } from '../../job-seeker/job-seeker.module';
import { RatingModalComponent } from './stages/action-modals/rating-modal/rating-modal.component';
import { ProfileVideoModalComponent } from './stages/action-modals/profile-video-modal/profile-video-modal.component';
import { TagsModalComponent } from './stages/action-modals/tags-modal/tags-modal.component';
import { AddToFolderModalComponent } from './stages/action-modals/add-to-folder-modal/add-to-folder-modal.component';
import { ShortToJobModalComponent } from './stages/action-modals/short-to-job-modal/short-to-job-modal.component';
import { NgbCollapseModule, NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import { TalentAcquisitionFiltersComponent } from './talent-acquisition-filters/talent-acquisition-filters.component';
import { FoldersComponent } from './folders/folders.component';
import { SuggestedCandidatesComponent } from './suggested-candidates/suggested-candidates.component';
import { CandidateCardComponent } from './suggested-candidates/candidate-card/candidate-card.component';
import { JobApplicantLookingStatusComponent } from './suggested-candidates/job-applicant-looking-status/job-applicant-looking-status.component';
import { ApplicantMainInfoComponent } from './components/applicant-main-info/applicant-main-info.component';
import { CandidateHistoryModalComponent } from './stages/action-modals/candidate-history-modal/candidate-history-modal.component';
import { CandidateHistoryItemComponent } from './stages/action-modals/candidate-history-modal/candidate-history-item/candidate-history-item.component';

@NgModule({
	declarations: [
		StagesComponent,
		StagesListComponent,
		ApplicantCardComponent,
		ApplicantActionsListComponent,
		RatingModalComponent,
		ProfileVideoModalComponent,
		TagsModalComponent,
		AddToFolderModalComponent,
		ShortToJobModalComponent,
		TalentAcquisitionFiltersComponent,
		SuggestedCandidatesComponent,
		CandidateCardComponent,
		JobApplicantLookingStatusComponent,
		FoldersComponent,
		ApplicantMainInfoComponent,
		CandidateHistoryModalComponent,
		CandidateHistoryItemComponent,
	],
	imports: [
		CommonModule,
		TalentAcquisitionRoutingModule,
		SharedModule,
		JobSeekerModule,
		NgbTooltipModule,
		ReactiveFormsModule,
		NgbCollapseModule,
	],
})
export class TalentAcquisitionModule {}
