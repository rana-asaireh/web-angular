import { Component, Input, OnInit } from '@angular/core';
import { STAGE_ACTIONS } from '@shared/constants/stages';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { ProcessLog } from '@shared/models/process-logs.model';
import { Applicant } from '@shared/models/applicant';

@Component({
	selector: 'hyr-process-log-stage-info',
	templateUrl: './process-log-stage-info.component.html',
	styleUrls: ['./process-log-stage-info.component.scss'],
})
export class ProcessLogStageInfoComponent implements OnInit {
	@Input() processLog!: ProcessLog;
	@Input() jobPost!: JobPostGETModel;
	@Input() last = false;
	@Input() isProcessLogCollapsed = true;
	@Input() application!: Applicant;
	currentAction?: string;

	STAGE_ACTIONS = STAGE_ACTIONS;

	ngOnInit(): void {
		this.assignCurrentAction();
	}

	assignCurrentAction(): void {
		this.currentAction = this.processLog.stage.actions?.[0]?.name;
	}
}
