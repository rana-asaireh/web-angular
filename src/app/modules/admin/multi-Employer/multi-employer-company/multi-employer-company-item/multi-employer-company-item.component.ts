import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { EMPLOYER_ACTIONS } from '@shared/constants/employer';
import { Employer } from '@shared/models/employer.model';

@Component({
	selector: 'hyr-multi-employer-company-item',
	templateUrl: './multi-employer-company-item.component.html',
	styleUrls: ['./multi-employer-company-item.component.scss'],
})
export class MultiEmployerCompanyItemComponent implements OnInit {
	@Input() employerData!: Employer;
	@Output() takeAction = new EventEmitter<any>();
	actions: { key: string; buttonType: string }[] = [];
	EMPLOYER_ACTIONS = EMPLOYER_ACTIONS;

	constructor() {}

	ngOnInit(): void {
		this.actions = [
			this.employerData?.employer_info?.activated
				? {
						key: EMPLOYER_ACTIONS.DEACTIVATE_EMPLOYER,
						buttonType: 'btn-outline-primary',
				  }
				: { key: EMPLOYER_ACTIONS.ACTIVATE_EMPLOYER, buttonType: 'btn-primary' },
			this.employerData?.employer_info?.publish_job_without_approvement
				? {
						key: EMPLOYER_ACTIONS.INVOKE_ABILITY_TO_PUBLISH,
						buttonType: 'btn-outline-primary',
				  }
				: {
						key: EMPLOYER_ACTIONS.GRANT_ABILITY_TO_PUBLISH,
						buttonType: 'btn-primary',
				  },
		];
	}
}
