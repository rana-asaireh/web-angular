import { Component, Input, OnInit } from '@angular/core';
import { STAGE_ACTIONS } from '@shared/constants/stages';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { ProcessLog } from '@shared/models/process-logs.model';

@Component({
	selector: 'hyr-candidate-history-info',
	templateUrl: './candidate-history-info.component.html',
	styleUrls: ['./candidate-history-info.component.scss'],
})
export class CandidateHistoryInfoComponent implements OnInit {
	@Input() processLog!: ProcessLog;
	@Input() jobPost!: JobPostGETModel;
	@Input() last = false;
	@Input() isProcessLogCollapsed = true;
	currentAction?: string;

	STAGE_ACTIONS = STAGE_ACTIONS;

	ngOnInit(): void {
		this.assignCurrentAction();
	}

	assignCurrentAction(): void {
		this.currentAction = this.processLog.stage.actions?.[0]?.name;
	}
}
