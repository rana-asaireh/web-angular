import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Stage } from '@shared/models/stage';
import { APPLICATION_STAGES } from '@shared/constants';

@Component({
	selector: 'hyr-stages-list',
	templateUrl: './stages-list.component.html',
	styleUrls: ['./stages-list.component.scss'],
})
export class StagesListComponent implements OnInit {
	constructor() {}

	@Input() stagesList: Stage[] = [];
	@Input() activeStage: Stage = { _id: '', name: APPLICATION_STAGES.APPLICATION, total_job_applications: 0 };
	@Output() stageSelected = new EventEmitter();

	ngOnInit(): void {
		console.log(this.activeStage);
	}
}
