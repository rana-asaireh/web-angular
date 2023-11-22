import { Component, OnInit } from '@angular/core';
import { TalentAcquisitionService } from '../services/talent-acquisition.service';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { print } from '@shared/utilities/print';
import { NOT_AVAILABLE, NUMBER_ROUND_2_DIGITS } from '@shared/constants/general';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { LANGUAGE } from '@shared/constants/website-settings';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';

@Component({
	selector: 'hyr-applicant-analysis',
	templateUrl: './applicant-analysis.component.html',
	styleUrls: ['./applicant-analysis.component.scss'],
})
export class ApplicantAnalysisComponent implements OnInit {
	NUMBER_ROUND_2_DIGITS = NUMBER_ROUND_2_DIGITS;
	NOT_AVAILABLE = NOT_AVAILABLE;
	constructor(
		private route: ActivatedRoute,
		public talentAcquisitionService: TalentAcquisitionService,
		public currentUserService: CurrentUserService,
		private websiteSettingService: WebsiteSettingsService,
	) {}
	applicationsStats!: { name: string; path: any; total?: number }[];
	analysisData: any;
	currentLang = LANGUAGE.EN;
	systemDefaultCurrency!: string;
	ngOnInit(): void {
		this.route.paramMap.subscribe((params: ParamMap) => {
			const jobId = params.get('jobId') as string;
			this.getApplicantAnalysis(jobId);
		});
		this.currentLang = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.websiteSettingService.websiteSettingsObservable$.subscribe((data: WebsiteSettings) => {
			this.systemDefaultCurrency = data.default_currency_obj.abbreviation;
		});
	}

	setupAnalysisBarData(allData: any): void {
		this.applicationsStats = [
			{ name: 'dashboard.by_country', path: allData?.percentages?.applications?.country },
			{ name: 'dashboard.by_city', path: allData?.percentages?.applications?.city },
			{ name: 'dashboard.by_nationality', path: allData?.percentages?.applications?.nationality },
			{ name: 'dashboard.by_age_groups', path: allData?.percentages?.applications?.age_group },
			{
				name: 'dashboard.by_education_backgrounds',
				path: allData?.percentages?.applications?.education,
			},
			{
				name: 'dashboard.by_gender',
				path: allData?.percentages?.applications?.gender?.buckets,
				total: allData?.percentages?.total,
			},
		];
	}
	getApplicantAnalysis(jobId: string): void {
		this.talentAcquisitionService.getApplicantAnalysis(jobId).subscribe((data: any) => {
			this.analysisData = data;
			this.setupAnalysisBarData(data);
		});
	}

	print(): void {
		print({ areaIdName: 'analytics-area' });
	}
}
