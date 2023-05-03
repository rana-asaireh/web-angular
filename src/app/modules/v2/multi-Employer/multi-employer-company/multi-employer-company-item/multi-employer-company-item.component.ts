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
		this.init();
	}

	init(): void {
		this.actions = [
			this.employerData?.employer_info?.activated
				? {
						key: EMPLOYER_ACTIONS.DEACTIVATE_EMPLOYER,
						buttonType: 'btn-outline-primary',
						disabled: false,
				  }
				: { key: EMPLOYER_ACTIONS.ACTIVATE_EMPLOYER, buttonType: 'btn-primary', disabled: false },
			this.employerData?.employer_info?.publish_job_without_approval
				? {
						key: EMPLOYER_ACTIONS.INVOKE_ABILITY_TO_PUBLISH,
						buttonType: 'btn-outline-primary',
						disabled: false,
				  }
				: {
						key: EMPLOYER_ACTIONS.GRANT_ABILITY_TO_PUBLISH,
						buttonType: 'btn-primary',
						disabled: !this.employerData?.employer_info?.activated,
				  },

			this.employerData?.employer_info?.ability_to_create_tags
				? {
						key: EMPLOYER_ACTIONS.INVOKE_ABILITY_TO_CREATE_TAGS,
						buttonType: 'btn-outline-primary',
						disabled: false,
				  }
				: {
						key: EMPLOYER_ACTIONS.GRANT_ABILITY_TO_CREATE_TAGS,
						buttonType: 'btn-primary',
						disabled: !this.employerData?.employer_info?.activated,
				  },

			this.employerData?.employer_info?.ability_to_search_job_seekers
				? {
						key: EMPLOYER_ACTIONS.INVOKE_ABILITY_TO_SEARCH_JOB_SEEKERS,
						buttonType: 'btn-outline-primary',
						disabled: false,
				  }
				: {
						key: EMPLOYER_ACTIONS.GRANT_ABILITY_TO_SEARCH_JOB_SEEKERS,
						buttonType: 'btn-primary',
						disabled: !this.employerData?.employer_info?.activated,
				  },

			...(this.websiteSettings?.career_fair_enabled
				? [
						this.employerData?.employer_info?.career_fair_feature_enabled
							? {
									key: EMPLOYER_ACTIONS.DISABLE_CAREER_FAIR_FEATURE,
									buttonType: 'btn-outline-primary',
									disabled: false,
							  }
							: {
									key: EMPLOYER_ACTIONS.ENABLE_CAREER_FAIR_FEATURE,
									buttonType: 'btn-primary',
									disabled: !this.employerData?.employer_info?.activated,
							  },
				  ]
				: []),
		];

		this.city =
			this.employerData?.employer_info?.employer_company?.city?.translations[this.currentUserLanguage]
				?.job_post || this.employerData?.employer_info?.employer_company?.city?.job_post;
		this.country =
			this.employerData?.employer_info?.employer_company?.country?.translations[this.currentUserLanguage]
				?.job_post || this.employerData?.employer_info?.employer_company?.country?.job_post;
	}

	takeActionClicked({ actionKey }: { actionKey: string }): void {
		this.isLoading = true;
		this.takeAction.emit({ employerId: this.employerData._id, action: actionKey });
	}
}
