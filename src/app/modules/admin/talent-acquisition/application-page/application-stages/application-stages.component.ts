import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { Applicant } from '@shared/models/applicant';
import { Stage } from '@shared/models/stages.model';

@Component({
	selector: 'hyr-application-stages',
	templateUrl: './application-stages.component.html',
	styleUrls: ['./application-stages.component.scss'],
})
export class ApplicationStagesComponent implements OnChanges {
	@Input() application!: Applicant;
	@Input() stages: Stage[] = [];
	@Output() stageToViewChange = new EventEmitter();
	currentActiveStageIndex = -1;
	constructor() {}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes?.stages?.currentValue) {
			this.currentActiveStageIndex = this.getActiveStageIndex();
		}
	}

	getActiveStageIndex(): number {
		return this.stages.findIndex((stage: any) => {
			return this.application.current_stage.stage._id === stage._id;
		});
	}
}
