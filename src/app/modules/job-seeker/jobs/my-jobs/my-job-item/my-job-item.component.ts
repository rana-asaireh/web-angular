import { Component, Input, OnInit } from '@angular/core';
import { Applicant, Stage2 } from '@shared/models/applicant';
import { STAGE_ACTIONS } from '@shared/constants';
import { Stage } from '@shared/models/stages.model';

@Component({
	selector: 'hyr-my-job-item',
	templateUrl: './my-job-item.component.html',
	styleUrls: ['./my-job-item.component.scss'],
})
export class MyJobItemComponent implements OnInit {
	constructor() {}

	@Input() jobItem!: Applicant;
	@Input() stages: Stage[] = [];
	public isCollapsed = true;
	stageActions = STAGE_ACTIONS;

	ngOnInit(): void {
		this.jobItem.stages = (this.jobItem.stages as Array<Stage2>).reverse();
	}

	getActiveStageIndex(): number {
		return this.stages.findIndex((stage: Stage) => {
			return (this.jobItem.current_stage.stage.name as string) === stage.name;
		});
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
