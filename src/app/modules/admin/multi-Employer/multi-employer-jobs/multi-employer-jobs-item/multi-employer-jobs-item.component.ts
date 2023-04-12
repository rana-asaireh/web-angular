import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { EMPLOYER_ACTIONS } from '@shared/constants/employer';
import { Employer } from '@shared/models/employer.model';

@Component({
	selector: 'hyr-multi-employer-jobs-item',
	templateUrl: './multi-employer-jobs-item.component.html',
	styleUrls: ['./multi-employer-jobs-item.component.scss'],
})
export class MultiEmployerJobsItemComponent implements OnInit {
	@Input() employerData!: Employer;
	@Output() takeAction = new EventEmitter<any>();
	actions: { key: string; isOutline: boolean }[] = [];
	EMPLOYER_ACTIONS = EMPLOYER_ACTIONS;

	buttonType = '';
	action = '';
	constructor() {}

	ngOnInit(): void {
		this.buttonType = this.employerData?.employer_info?.activated ? 'btn-outline-primary' : 'btn-primary';
		this.action = this.employerData?.employer_info?.activated
			? this.EMPLOYER_ACTIONS.DEACTIVATE_EMPLOYER
			: this.EMPLOYER_ACTIONS.ACTIVATE_EMPLOYER;
	}
}
