import { Component, Input, OnInit } from '@angular/core';
import { Applicant } from '@shared/models/applicant';
import { TranslateService } from '@ngx-translate/core';
import { translateDropDownField } from '@shared/utilities/translate-dropdown-fields';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { LANGUAGE } from '@shared/constants/website-settings';

@Component({
	selector: 'hyr-agency-applicant-info',
	templateUrl: './agency-applicant-info.component.html',
	styleUrls: ['./agency-applicant-info.component.scss'],
})
export class AgencyApplicantInfoComponent implements OnInit {
	@Input() applicant!: Applicant;
	@Input() currentStageName = '';

	constructor(public translateService: TranslateService, private currentUserService: CurrentUserService) {}

	ngOnInit(): void {
		if (this.currentUserService.getCurrentLanguage() !== LANGUAGE.EN) {
			this.translateCardFields();
		}
	}

	translateCardFields(): void {
		translateDropDownField(this.applicant.jobseeker.current_country_of_residence);
		translateDropDownField(this.applicant.jobseeker.current_city_of_residence);
	}
}
