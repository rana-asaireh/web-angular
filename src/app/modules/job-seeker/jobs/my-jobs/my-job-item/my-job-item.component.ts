import { Component, Input, OnInit } from '@angular/core';
import { Applicant, Stage2 } from '@shared/models/applicant';
import { STAGE_ACTIONS } from '@shared/constants';
import { Stage } from '@shared/models/stages.model';
import { TranslateService } from '@ngx-translate/core';

@Component({
	selector: 'hyr-my-job-item',
	templateUrl: './my-job-item.component.html',
	styleUrls: ['./my-job-item.component.scss'],
})
export class MyJobItemComponent implements OnInit {
	@Input() jobItem!: Applicant;
	public isCollapsed = true;
	stageActions = STAGE_ACTIONS;
	currentStage: Stage | null = null;

	constructor(public translateService: TranslateService) {}

	ngOnInit(): void {
		this.jobItem.stages = (this.jobItem.stages as Array<Stage2>).reverse();
		this.currentStage =
			this.jobItem.job_post.stages_clone?.find((stage: Stage) => {
				return stage._id === this.jobItem.current_stage.stage._id;
			}) || null;
	}

	getActiveStageIndex(): number {
		return (
			this.jobItem.stages?.findIndex((stage: Stage2) => {
				return (this.jobItem.current_stage.stage.name as string) === stage.stage;
			}) || -1
		);
	}

	isStage(actionName: string): boolean {
		if (this.jobItem.current_stage.stage.actions) {
			return !!this.jobItem.current_stage.stage.actions.find(actionItem => {
				return actionItem.name === actionName;
			});
		}
		return false;
	}
}
