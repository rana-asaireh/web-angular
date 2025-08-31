import { Component, Input } from '@angular/core';
import { ProcessLog } from '@shared/models/process-logs.model';

@Component({
	selector: 'hyr-profile-approval-candidate-history',
	templateUrl: './profile-approval-candidate-history.component.html',
	styleUrls: ['./profile-approval-candidate-history.component.scss'],
})
export class ProfileApprovalCandidateHistoryComponent {
	@Input() processLog!: ProcessLog;
}
