import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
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
	barchartData: ChartData = this.candidateAnalyticsService.getJobSeekerByAnalyticsBarChartData({
		jobseekerAnalysisData: [],
	});
	apiPaths = apiPaths;
	formGroup: FormGroup = new FormGroup({});

	constructor(private candidateAnalyticsService: CandidateAnalyticsService) {}

	ngOnInit() {
		this.getJobSeekerAnalysisData({ updateDropdown: true });
	}

	getJobSeekerAnalysisData({ year, updateDropdown = false }: { year?: string; updateDropdown?: boolean }) {
		this.candidateAnalyticsService.getJobseekerAnalysis({ year }).subscribe(data => {
			this.barchartData = this.candidateAnalyticsService.getJobSeekerByAnalyticsBarChartData({
				jobseekerAnalysisData: data.job_seekers_analysis_per_month,
			});
			this.barchartData = { ...this.barchartData };
			if (updateDropdown) {
				this.updateYearsDropdown(data);
			}
		});
	}

	updateYearsDropdown(data: CandidateAnalyticsJobSeekerAnalysis) {
		this.jobSeekerByYearInput.options = data.years_dropdown.map(
			(dropdownItem): Option => {
				return {
					_id: dropdownItem,
					option: dropdownItem,
				};
			},
		);
		this.jobSeekerByYearInput.answer = [`${data.job_seekers_analysis_per_month?.[0]?.year || ''}`];
		this.jobSeekerByYearInput = { ...this.jobSeekerByYearInput };
	}

	jobSeekerByYearInput: DynamicInput = {
		key: 'year',
		placeholder: 'dashboard.year',
		label: '',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		options: [],
		validations: {
			exists: false,
		},
		config: {
			hideTopLabel: true,
			isSearchable: false,
			canClearAll: false,
		},
	};

	yearDropdownChanged({ year }: { year: string }) {
		this.getJobSeekerAnalysisData({ year });
	}
}
