import { Component, Input, OnInit } from '@angular/core';
import { AgencyCandidate } from '@shared/models/applicant';
import { TranslateService } from '@ngx-translate/core';
import { translateDropDownField } from '@shared/utilities/translate-dropdown-fields';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { LANGUAGE } from '@shared/constants/website-settings';
import { STATUS } from '@shared/constants/general';

@Component({
	selector: 'hyr-agency-applicant-info',
	templateUrl: './agency-applicant-info.component.html',
	styleUrls: ['./agency-applicant-info.component.scss'],
})
export class AgencyApplicantInfoComponent implements OnInit {
	@Input() applicant!: AgencyCandidate;
	//@Input() applicant!: Applicant;
	@Input() currentStageName = '';
	@Input() hideRating = false;
	STATUS = STATUS;

	constructor(public translateService: TranslateService, private currentUserService: CurrentUserService) {}

	ngOnInit(): void {
		if (this.currentUserService.getCurrentLanguage() !== LANGUAGE.EN) {
			this.translateCardFields();
		}
	}

	translateCardFields(): void {
		translateDropDownField(this.applicant.current_country_of_residence);
		translateDropDownField(this.applicant.current_city_of_residence);
	}
}
