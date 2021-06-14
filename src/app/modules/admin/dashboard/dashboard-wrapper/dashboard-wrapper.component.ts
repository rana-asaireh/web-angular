import { Component, OnInit } from '@angular/core';
import { DashboardService } from '../service/dashboard.service';

@Component({
	selector: 'hyr-dashboard-wrapper',
	templateUrl: './dashboard-wrapper.component.html',
	styleUrls: ['./dashboard-wrapper.component.scss'],
})
export class DashboardWrapperComponent implements OnInit {
	analytics: any;
	countriesData: any[] = [];

	// TODO:: move them into service
	requisitionStatistics = {
		main: {
			value: 24,
			label: 'dashboard.total_number_of_requisition',
		},
		sub: [
			{
				title: '',
				statistics: [
					{
						value: 344,
						label: 'dashboard.active_jobs',
					},
					{
						value: 56,
						label: 'dashboard.expired_jobs',
					},
					{
						value: 24,
						label: 'dashboard.jobs_on_hold',
					},
				],
			},
			{
				title: 'dashboard.job_analysis',
				statistics: [
					{
						value: 21,
						label: 'dashboard.active_jobs',
					},
					{
						value: 24,
						label: 'dashboard.expired_jobs',
					},
					{
						value: 0,
						label: 'dashboard.jobs_on_hold',
					},
				],
			},
		],
	};
	publishJobsStatistics = {
		main: {
			value: 1345,
			label: 'dashboard.publish_jobs',
		},
		sub: [
			{
				title: 'dashboard.hired',
				statistics: [
					{
						value: 344,
						label: 'dashboard.active_jobs',
					},
					{
						value: 156,
						label: 'dashboard.expired_jobs',
					},
					{
						value: 24,
						label: 'dashboard.jobs_on_hold',
					},
				],
			},
			{
				title: 'dashboard.non_hired',
				statistics: [
					{
						value: 21,
						label: 'dashboard.active_jobs',
					},
					{
						value: 24,
						label: 'dashboard.expired_jobs',
					},
					{
						value: 0,
						label: 'dashboard.jobs_on_hold',
					},
				],
			},
		],
	};

	jobPosting = [
		{ id: 1, label: 'Jan', value: 0 },
		{ id: 2, label: 'Feb', value: 0 },
		{ id: 3, label: 'Mar', value: 0 },
		{ id: 4, label: 'Apr', value: 0 },
		{ id: 5, label: 'May', value: 0 },
		{ id: 6, label: 'Jun', value: 0 },
		{ id: 7, label: 'Jul', value: 0 },
		{ id: 8, label: 'Aug', value: 0 },
		{ id: 9, label: 'Sep', value: 0 },
		{ id: 10, label: 'Oct', value: 0 },
		{ id: 11, label: 'Nov', value: 0 },
		{ id: 12, label: 'Dec', value: 0 },
	];
	jobApplications = [
		{ id: 1, label: 'Jan', value: 0 },
		{ id: 2, label: 'Feb', value: 0 },
		{ id: 3, label: 'Mar', value: 0 },
		{ id: 4, label: 'Apr', value: 0 },
		{ id: 5, label: 'May', value: 0 },
		{ id: 6, label: 'Jun', value: 0 },
		{ id: 7, label: 'Jul', value: 0 },
		{ id: 8, label: 'Aug', value: 0 },
		{ id: 9, label: 'Sep', value: 0 },
		{ id: 10, label: 'Oct', value: 0 },
		{ id: 11, label: 'Nov', value: 0 },
		{ id: 12, label: 'Dec', value: 0 },
	];

	constructor(private dashboardService: DashboardService) {}

	ngOnInit(): void {
		this.getAdvancedFiltersData();
	}

	getAdvancedFiltersData($event: any = ''): void {
		this.dashboardService.getAdvancedFiltersData($event).subscribe((data: any) => {
			this.analytics = data;

			// process data
			this.processJobPostingData(this.analytics.job_posting_stats);
			this.processJobApplicationsData(this.analytics.job_applications_stats);
			this.countriesData = this.analytics.applicants_by_locations.map((country: any) => {
				return [country.country.toLowerCase(), country.count];
			});
		});
	}

	processJobPostingData(data: any): void {
		this.jobPosting.map((item: any) => {
			item.value =
				data.find((value: any) => {
					return item.id === value._id.month;
				})?.count || 0;

			// convert the value to percentage
			item.percentage = (Number(item.value) / Number(this.analytics.total_published_jobs)) * 100;
		});
	}

	processJobApplicationsData(data: any): void {
		this.jobApplications.map((item: any) => {
			item.value =
				data.find((value: any) => {
					return item.id === value._id.month;
				})?.count || 0;

			// convert the value to percentage
			item.percentage = (Number(item.value) / Number(this.analytics.total_job_applications)) * 100;
		});
	}
}
