import { Component, OnInit } from '@angular/core';
import { Location } from '@angular/common';
import { TalentAcquisitionService } from '../services/talent-acquisition.service';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { print } from '@shared/utilities/print';

@Component({
	selector: 'hyr-applicant-analysis',
	templateUrl: './applicant-analysis.component.html',
	styleUrls: ['./applicant-analysis.component.scss'],
})
export class ApplicantAnalysisComponent implements OnInit {
	constructor(
		private location: Location,
		private route: ActivatedRoute,
		public talentAcquisitionService: TalentAcquisitionService,
	) {}

	analysisData: any;

	ngOnInit(): void {
		this.route.paramMap.subscribe((params: ParamMap) => {
			const jobId = params.get('jobId') as string;
			this.getApplicantAnalysis(jobId);
		});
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
		print({ areaClassName: 'analytics-area' });
	}
}
