import { Component, Input, OnInit } from '@angular/core';
import { APPLICATION_STAGES } from '@shared/constants';
import { Applicant } from '@shared/models/applicant';

@Component({
	selector: 'hyr-application-stages',
	templateUrl: './application-stages.component.html',
	styleUrls: ['./application-stages.component.scss'],
})
export class ApplicationStagesComponent implements OnInit {
	@Input() application!: Applicant;

	stages: { name: string }[] = Object.values(APPLICATION_STAGES).map(stage => {
		return { name: stage };
	});

	constructor() {}

	ngOnInit(): void {}

	getActiveStageIndex(): number {
		return this.stages.findIndex((stage: any) => {
			return this.application.current_stage.stage.name === stage.name;
		});
	}

	stepSelected(step: number): void {
		console.log(step);
	}
}
