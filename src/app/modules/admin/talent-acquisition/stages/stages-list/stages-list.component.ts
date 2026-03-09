import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { Stage } from '@shared/models/stages.model';
import { APPLICATION_STAGES } from '@shared/constants/stages';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-stages-list',
	templateUrl: './stages-list.component.html',
	styleUrls: ['./stages-list.component.scss'],
})
export class StagesListComponent implements OnChanges {
	constructor(private currentUserService: CurrentUserService) {}
	ngOnChanges(): void {
		console.log(this.activeStage);
		console.log(this.stagesList);
	}

	@Input() stagesList: Stage[] = [];
	@Input() activeStage: Stage = {
		_id: '',
		name: APPLICATION_STAGES.APPLICATION,
		fixed_name: APPLICATION_STAGES.APPLICATION,
		total_job_applications: 0,
		actions: [],
		order: 1,
		fixed: false,
		skippable: false,
		deletable: false,
		applications_count: 0,
		deleted: false,
		final_stage: false,
		count: 0,
	};
	@Output() stageSelected = new EventEmitter();

	APPLICATION_STAGES = APPLICATION_STAGES;
	CURRENT_LANGUAGE = this.currentUserService?.getCurrentLanguage()?.toUpperCase();
}
