import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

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
import { ReactiveFormsModule } from '@angular/forms';
import { TalentAcquisitionFiltersComponent } from './talent-acquisition-filters/talent-acquisition-filters.component';
import { FoldersComponent } from './folders/folders.component';
import { ApplicantMainInfoComponent } from './components/applicant-main-info/applicant-main-info.component';
import { CandidateHistoryModalComponent } from './stages/action-modals/candidate-history-modal/candidate-history-modal.component';
import { CandidateHistoryItemComponent } from './stages/action-modals/candidate-history-modal/candidate-history-item/candidate-history-item.component';
import { ApplicantsTopBarComponent } from './components/applicants-top-bar/applicants-top-bar.component';
import { UploadCandidateCvModalComponent } from './components/upload-candidate-cv-modal/upload-candidate-cv-modal.component';
import { ApplicantAnalysisComponent } from './applicant-analysis/applicant-analysis.component';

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
		FoldersComponent,
		ApplicantMainInfoComponent,
		CandidateHistoryModalComponent,
		CandidateHistoryItemComponent,
		ApplicantsTopBarComponent,
		UploadCandidateCvModalComponent,
		ApplicantAnalysisComponent,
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
