import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { EMPLOYER_ACTIONS } from '@shared/constants/employer';
import { Employer } from '@shared/models/employer.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';

@Component({
	selector: 'hyr-multi-employer-company-item',
	templateUrl: './multi-employer-company-item.component.html',
	styleUrls: ['./multi-employer-company-item.component.scss'],
})
export class MultiEmployerCompanyItemComponent implements OnInit {
	@Input() employerData!: Employer;
	@Input() currentUserLanguage = '';
	@Input() isLoading = false;
	@Input() websiteSettings!: WebsiteSettings;
	@Output() takeAction = new EventEmitter<any>();
	actions: { key: string; buttonType: string; disabled: boolean }[] = [];
	city = '';
	country = '';

	ngOnInit(): void {
		this.initEmployerActionsAndData();
	}

	initEmployerActionsAndData(): void {
		const employerDataInfo = this.employerData?.employer_info;
		const employerCompanyInfo = employerDataInfo?.employer_company;

		this.actions = [
			employerDataInfo?.activated
				? {
						key: EMPLOYER_ACTIONS.DEACTIVATE_EMPLOYER,
						buttonType: 'btn-outline-primary',
						disabled: false,
				  }
				: { key: EMPLOYER_ACTIONS.ACTIVATE_EMPLOYER, buttonType: 'btn-primary', disabled: false },
			employerDataInfo?.publish_job_without_approval
				? {
						key: EMPLOYER_ACTIONS.INVOKE_ABILITY_TO_PUBLISH,
						buttonType: 'btn-outline-primary',
						disabled: false,
				  }
				: {
						key: EMPLOYER_ACTIONS.GRANT_ABILITY_TO_PUBLISH,
						buttonType: 'btn-primary',
						disabled: !employerDataInfo?.activated,
				  },

			employerDataInfo?.ability_to_create_tags
				? {
						key: EMPLOYER_ACTIONS.INVOKE_ABILITY_TO_CREATE_TAGS,
						buttonType: 'btn-outline-primary',
						disabled: false,
				  }
				: {
						key: EMPLOYER_ACTIONS.GRANT_ABILITY_TO_CREATE_TAGS,
						buttonType: 'btn-primary',
						disabled: !employerDataInfo?.activated,
				  },

			employerDataInfo?.ability_to_search_job_seekers
				? {
						key: EMPLOYER_ACTIONS.INVOKE_ABILITY_TO_SEARCH_JOB_SEEKERS,
						buttonType: 'btn-outline-primary',
						disabled: false,
				  }
				: {
						key: EMPLOYER_ACTIONS.GRANT_ABILITY_TO_SEARCH_JOB_SEEKERS,
						buttonType: 'btn-primary',
						disabled: !employerDataInfo?.activated,
				  },

			...(this.websiteSettings?.career_fair_enabled
				? [
						employerDataInfo?.career_fair_feature_enabled
							? {
									key: EMPLOYER_ACTIONS.DISABLE_CAREER_FAIR_FEATURE,
									buttonType: 'btn-outline-primary',
									disabled: false,
							  }
							: {
									key: EMPLOYER_ACTIONS.ENABLE_CAREER_FAIR_FEATURE,
									buttonType: 'btn-primary',
									disabled: !employerDataInfo?.activated,
							  },
				  ]
				: []),
		];

		this.city =
			employerCompanyInfo?.city?.translations[this.currentUserLanguage]?.job_post ||
			employerCompanyInfo?.city?.job_post;
		this.country =
			employerCompanyInfo?.country?.translations[this.currentUserLanguage]?.job_post ||
			employerCompanyInfo?.country?.job_post;
	}

	takeActionClicked({ actionKey }: { actionKey: string }): void {
		this.isLoading = true;
		this.takeAction.emit({ employerId: this.employerData._id, action: actionKey });
	}
}
