import { Component, Input, OnInit } from '@angular/core';
import { STAGE_ACTIONS } from '@shared/constants/stages';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { ProcessLog } from '@shared/models/process-logs.model';

@Component({
	selector: 'hyr-process-log-stage-info',
	templateUrl: './process-log-stage-info.component.html',
	styleUrls: ['./process-log-stage-info.component.scss'],
})
export class ProcessLogStageInfoComponent implements OnInit {
	@Input() processLog!: ProcessLog;
	@Input() jobPost!: JobPostGETModel;

	currentAction?: string;
	STAGE_ACTIONS = STAGE_ACTIONS;

	// To check if the log has stage info (to show the view more button or not)
	hasStageInfo = false;

	// To collapse the process log section
	isProcessLogCollapsed = true;

	ngOnInit(): void {
		this.hasStageInfo =
			!!this.processLog?.interviews?.length ||
			!!this.processLog?.offers?.length ||
			!!this.processLog?.assessment_submissions?.length ||
			!!this.processLog?.checklist?.length;
		this.assignCurrentAction();
	}

	assignCurrentAction(): void {
		this.currentAction = this.processLog.stage.actions?.[0]?.name;
	}
}
