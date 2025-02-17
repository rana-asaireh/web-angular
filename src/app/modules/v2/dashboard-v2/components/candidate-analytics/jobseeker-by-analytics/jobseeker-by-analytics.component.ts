import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { DynamicInput, Option } from '@shared/models/dynamic-input.model';
import { CandidateAnalyticsService } from '@v2/dashboard-v2/components/candidate-analytics/candidate-analytics.service';
import { ChartData } from 'chart.js';
import { CandidateAnalyticsJobSeekerAnalysis } from '@shared/models/dashboard-data.model';
import { apiPaths } from '@shared/api-paths';

@Component({
	selector: 'hyr-jobseeker-by-analytics',
	templateUrl: './jobseeker-by-analytics.component.html',
	styleUrls: ['./jobseeker-by-analytics.component.scss'],
})
export class JobseekerByAnalyticsComponent implements OnInit {
	barchartData: ChartData = { labels: [], datasets: [] };
	apiPaths = apiPaths;
	formGroup: FormGroup = new FormGroup({});
	jobSeekerByYearInput?: DynamicInput;

	constructor(private candidateAnalyticsService: CandidateAnalyticsService) {}

	ngOnInit() {
		this.getJobSeekerAnalysisData({ updateDropdown: true });
	}

	getJobSeekerAnalysisData({ year, updateDropdown = false }: { year?: string; updateDropdown?: boolean }) {
		this.candidateAnalyticsService.getJobseekerAnalysis({ year }).subscribe(candidateAnalyticsJobSeekerAnalysis => {
			this.barchartData = this.candidateAnalyticsService.getJobSeekerByAnalyticsBarChartData({
				jobseekerAnalysisData: candidateAnalyticsJobSeekerAnalysis.job_seekers_analysis_per_month,
			});

			if (updateDropdown) {
				this.updateYearsDropdown({ candidateAnalyticsJobSeekerAnalysis });
			}
		});
	}

	updateYearsDropdown({
		candidateAnalyticsJobSeekerAnalysis: { years_dropdown, job_seekers_analysis_per_month },
	}: {
		candidateAnalyticsJobSeekerAnalysis: CandidateAnalyticsJobSeekerAnalysis;
	}) {
		const dropdownOptions = this.generateDropdownYearOptions({ options: years_dropdown });
		this.jobSeekerByYearInput = this.candidateAnalyticsService.generateYearDropdown({
			options: dropdownOptions,
			answer: [`${job_seekers_analysis_per_month?.[0]?.year || ''}`],
		});
		this.jobSeekerByYearInput = { ...this.jobSeekerByYearInput };
	}

	private generateDropdownYearOptions({ options }: { options: string[] }) {
		return options.map(
			(dropdownItem): Option => {
				return {
					_id: dropdownItem,
					option: dropdownItem,
				};
			},
		);
	}

	yearDropdownChanged({ year }: { year: string }) {
		this.getJobSeekerAnalysisData({ year });
	}
}
