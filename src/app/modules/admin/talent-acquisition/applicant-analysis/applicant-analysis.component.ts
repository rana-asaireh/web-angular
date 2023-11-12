import { Component, OnInit } from '@angular/core';
import { Location } from '@angular/common';
import { TalentAcquisitionService } from '../services/talent-acquisition.service';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { print } from '@shared/utilities/print';
import { NUMBER_ROUND_2_DIGITS } from '@shared/constants/general';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { LANGUAGE } from '@shared/constants/website-settings';

@Component({
	selector: 'hyr-applicant-analysis',
	templateUrl: './applicant-analysis.component.html',
	styleUrls: ['./applicant-analysis.component.scss'],
})
export class ApplicantAnalysisComponent implements OnInit {
	NUMBER_ROUND_2_DIGITS = NUMBER_ROUND_2_DIGITS;
	constructor(
		private location: Location,
		private route: ActivatedRoute,
		public talentAcquisitionService: TalentAcquisitionService,
		public currentUserService: CurrentUserService,
	) {}

	analysisData: any;
	currentLang = LANGUAGE.EN;
	ngOnInit(): void {
		this.route.paramMap.subscribe((params: ParamMap) => {
			const jobId = params.get('jobId') as string;
			this.getApplicantAnalysis(jobId);
		});
		this.currentLang = this.currentUserService.getCurrentLanguage().toUpperCase();
	}

	goBack(): void {
		this.location.back();
	}

	getApplicantAnalysis(jobId: string): void {
		this.talentAcquisitionService.getApplicantAnalysis(jobId).subscribe((data: any) => {
			this.analysisData = data;
		});
	}

	print(): void {
		print({ areaIdName: 'analytics-area' });
	}
}
