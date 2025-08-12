import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgbModule, NgbCollapseModule, NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import { TranslateModule } from '@ngx-translate/core';
import { CandidateHistoryInfoComponent } from './candidate-history-info.component';
import { ProfileApprovalCandidateHistoryComponent } from './profile-approval-candidate-history/profile-approval-candidate-history.component';
import { ChecklistCandidateHistoryComponent } from './checklist-candidate-history/checklist-candidate-history.component';
import { ChecklistItemCandidateHistoryComponent } from './checklist-candidate-history/checklist-item-candidate-history/checklist-item-candidate-history.component';
import { SharedModule } from '@shared/shared.module';

@NgModule({
	declarations: [
		CandidateHistoryInfoComponent,
		ProfileApprovalCandidateHistoryComponent,
		ChecklistCandidateHistoryComponent,
		ChecklistItemCandidateHistoryComponent,
	],
	imports: [CommonModule, SharedModule, NgbModule, NgbCollapseModule, NgbTooltipModule, TranslateModule],
	exports: [
		CandidateHistoryInfoComponent,
		ProfileApprovalCandidateHistoryComponent,
		ChecklistCandidateHistoryComponent,
		ChecklistItemCandidateHistoryComponent,
	],
})
export class CandidateHistoryInfoModule {}
