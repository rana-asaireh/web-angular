import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TalentAcquisitionModule } from '../../admin/talent-acquisition/talent-acquisition.module';
import { SharedModule } from '@shared/shared.module';
import { NgbModule, NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import { TranslateModule } from '@ngx-translate/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CandidateSearchV2Component } from './components/candidate-search-v2/candidate-search-v2.component';
import { CandidatesListV2Component } from './components/candidates-list-v2/candidates-list-v2.component';
import { SearchTagsV2Component } from './components/search-tags-v2/search-tags-v2.component';
import { SearchTagsContainerComponent } from './components/search-tags-v2/search-tags-container/search-tags-container.component';
import { CandidateCardComponent } from '@v2/search/components/candidate-card/candidate-card/candidate-card.component';
import { ApplicantActionsModule } from '@v2/applicant-v2/applicant-actions/applicant-actions.module';
import { ProfileV2Module } from '@v2/profile-v2/profile-v2.module';
import { InternalDataHubModule } from '../internal-data-hub/internal-data-hub.module';
import { EligibleCandidatesComponent } from './components/eligible-candidates/eligible-candidates.component';
import { AiCvParsingModule } from '../ai-cv-parsing/ai-cv-parsing.module';
import { UploadCvSelectionModalComponent } from './components/candidates-list-v2/upload-cv-selection-modal/upload-cv-selection-modal.component';

@NgModule({
	declarations: [
		CandidateSearchV2Component,
		CandidatesListV2Component,
		SearchTagsV2Component,
		SearchTagsContainerComponent,
		CandidateCardComponent,
		EligibleCandidatesComponent,
		UploadCvSelectionModalComponent,
	],
	imports: [
		CommonModule,
		FormsModule,
		ReactiveFormsModule,
		TalentAcquisitionModule,
		SharedModule,
		NgbModule,
		TranslateModule,
		NgbTooltipModule,
		ApplicantActionsModule,
		ProfileV2Module,
		InternalDataHubModule,
		AiCvParsingModule,
	],
	exports: [SearchTagsContainerComponent],
})
export class SearchV2Module {}
