import { Component, Input, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { ApplicantWeightedForm } from '@shared/models/applicant';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-internal-applicant-card',
	templateUrl: './internal-applicant-card.component.html',
	styleUrls: ['./internal-applicant-card.component.scss'],
})
export class InternalApplicantCardComponent implements OnInit {
	@Input() applicantData!: ApplicantWeightedForm;
	stepperOrgStructureLevelsData: { levelName: string; unitName: string }[] = [];
	isCollapsed = true;

	currentUserLanguage = '';
	constructor(private currentUserService: CurrentUserService, private translateService: TranslateService) {}

	ngOnInit(): void {
		this.currentUserLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.prepareOrgStructureLevelsData();
	}

	redirectToProfile(): void {
		window.open('/admin/talent-acquisition/candidate-search/profile/' + this.applicantData.jobseeker._id, '_blank');
	}

	prepareOrgStructureLevelsData(): void {
		const { sector, division, department, section } = this.applicantData;
		const levels = [
			{ key: 'fields_list.Sector', value: sector },
			{ key: 'fields_list.Division', value: division },
			{ key: 'fields_list.Department', value: department },
			{ key: 'fields_list.Section', value: section },
		];

		this.stepperOrgStructureLevelsData = levels.map(({ key, value }) => ({
			levelName: this.translateService.instant(key),
			unitName: value || '-',
		}));
	}
}
