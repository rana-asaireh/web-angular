import { Component, Input } from '@angular/core';
import { ProcessLog } from '@shared/models/process-logs.model';

@Component({
	selector: 'hyr-profile-approval-process-log',
	templateUrl: './profile-approval-process-log.component.html',
	styleUrls: ['./profile-approval-process-log.component.scss'],
})
export class ProfileApprovalProcessLogComponent {
	@Input() processLog!: ProcessLog;
}
