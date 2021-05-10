import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Applicant } from '@shared/models/applicant';
import { Profile } from '@shared/models/profile.model';
import { Stage } from '@shared/models/stages.model';

@Component({
	selector: 'hyr-application-sub-stages',
	templateUrl: './application-sub-stages.component.html',
	styleUrls: ['./application-sub-stages.component.scss'],
})
export class ApplicationSubStagesComponent implements OnInit {
	@Input() profileFields!: Profile;
	@Input() application!: Applicant;
	@Input() stages: Stage[] = [];
	@Input() jobPost!: any;

	@Output() refreshApplicant: EventEmitter<any> = new EventEmitter();
	activeTab = 'hiring_process';

	constructor() {}

	ngOnInit(): void {}

	changeTab(tabId: string): void {
		this.activeTab = tabId;
	}

	emitRefreshApplicant(): void {
		this.refreshApplicant.emit({});
	}
}
