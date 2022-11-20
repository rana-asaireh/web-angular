import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Stage } from '@shared/models/stages.model';
import { APPLICATION_STAGES } from '@shared/constants/stages';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-stages-list',
	templateUrl: './stages-list.component.html',
	styleUrls: ['./stages-list.component.scss'],
})
export class StagesListComponent implements OnInit {
	constructor(private currentUserService: CurrentUserService) {}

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

	ngOnInit(): void {}

	getStageHeadClass(stage: string = ''): string {
		if (stage === APPLICATION_STAGES.JUNK) {
			return 'btn-danger';
		} else if (stage === APPLICATION_STAGES.APPLICATION) {
			return 'btn-primary';
		} else {
			return 'bg-light-blue-300';
		}
	}

	getStageClass(stage: string = ''): string {
		if (stage === APPLICATION_STAGES.JUNK) {
			return 'bg-light-danger';
		} else if (stage === APPLICATION_STAGES.APPLICATION) {
			return 'bg-primary';
		} else {
			return 'bg-light-blue-200';
		}
	}

	getTextClass(stage: string = ''): string {
		if (stage === APPLICATION_STAGES.APPLICATION) {
			return 'text-white';
		} else {
			return 'text-primary';
		}
	}
}
