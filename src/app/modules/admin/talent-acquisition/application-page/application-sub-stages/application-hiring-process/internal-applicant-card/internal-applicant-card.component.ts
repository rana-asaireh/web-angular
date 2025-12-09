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

	prepareOrgStructureLevelsData(): void {
		const { sector, division, department, section } = this.applicantData;

		if (!sector) {
			return;
		}
		this.stepperOrgStructureLevelsData.push({
			levelName: this.translateService.instant('fields_list.Sector'),
			unitName: sector,
		});
		if (!division) {
			return;
		}
		this.stepperOrgStructureLevelsData.push({
			levelName: this.translateService.instant('fields_list.Division'),
			unitName: division,
		});
		if (!department) {
			return;
		}
		this.stepperOrgStructureLevelsData.push({
			levelName: this.translateService.instant('fields_list.Department'),
			unitName: department,
		});
		if (!section) {
			return;
		}
		this.stepperOrgStructureLevelsData.push({
			levelName: this.translateService.instant('fields_list.Section'),
			unitName: section,
		});
	}
}
