import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { EMPLOYER_ACTIONS } from '@shared/constants/employer';
import { Employer } from '@shared/models/employer.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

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
	city = '';
	country = '';
	currentUserLanguage = '';

	constructor(public currentUserService: CurrentUserService) {}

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
		this.currentUserLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();

		this.city =
			this.employerData?.employer_info?.employer_company?.city?.translations[this.currentUserLanguage]
				?.job_post || this.employerData?.employer_info?.employer_company?.city?.job_post;
		this.country =
			this.employerData?.employer_info?.employer_company?.country?.translations[this.currentUserLanguage]
				?.job_post || this.employerData?.employer_info?.employer_company?.country?.job_post;
	}
}
