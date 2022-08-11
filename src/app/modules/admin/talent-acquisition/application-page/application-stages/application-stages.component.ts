import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Applicant } from '@shared/models/applicant';
import { Stage } from '@shared/models/stages.model';

@Component({
	selector: 'hyr-application-stages',
	templateUrl: './application-stages.component.html',
	styleUrls: ['./application-stages.component.scss'],
})
export class ApplicationStagesComponent implements OnInit {
	@Input() application!: Applicant;
	@Input() stages: Stage[] = [];
	@Output() stageToViewChange = new EventEmitter();

	constructor() {}

	ngOnInit(): void {
		this.setClickableStage();
	}

	getActiveStageIndex(): number {
		return this.stages.findIndex((stage: any) => {
			return this.application.current_stage.stage._id === stage._id;
		});
	}

	setClickableStage(): void {
		this.stages = this.stages.map(stage => {
			return stage;
		});
	}
}
