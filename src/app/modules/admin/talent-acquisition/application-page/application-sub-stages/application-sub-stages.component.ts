import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Applicant } from '@shared/models/applicant';
import { Profile } from '@shared/models/profile.model';

@Component({
	selector: 'hyr-application-sub-stages',
	templateUrl: './application-sub-stages.component.html',
	styleUrls: ['./application-sub-stages.component.scss'],
})
export class ApplicationSubStagesComponent implements OnInit {
	@Input() fields!: Profile;
	@Input() application!: Applicant;
	@Output() refreshApplicant: EventEmitter<any> = new EventEmitter();
	activeTab = 'process_logs';

	constructor() {}

	ngOnInit(): void {}

	changeTab(tabId: string): void {
		this.activeTab = tabId;
	}
}
