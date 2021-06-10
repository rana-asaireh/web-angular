import { Component, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-dashboard-wrapper',
	templateUrl: './dashboard-wrapper.component.html',
	styleUrls: ['./dashboard-wrapper.component.scss'],
})
export class DashboardWrapperComponent implements OnInit {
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
	delayedVacancies = [
		{ label: 'dashboard.less_than_20_days', value: '912' },
		{ label: 'dashboard.more_than_20_days_and_less_than_40', value: '22' },
		{ label: 'dashboard.more_than_20_days', value: '34' },
	];
	jobPosting = [
		{ label: 'Jan', value: 98 },
		{ label: 'Feb', value: 44 },
		{ label: 'Mar', value: 13 },
		{ label: 'Apr', value: 2 },
		{ label: 'May', value: 1 },
		{ label: 'Jun', value: 90 },
		{ label: 'Jul', value: 12 },
		{ label: 'Aug', value: 13 },
		{ label: 'Sep', value: 12 },
		{ label: 'Oct', value: 33 },
		{ label: 'Nov', value: 12 },
		{ label: 'Dec', value: 85 },
	];
	jobApplications = [
		{ label: 'Jan', value: 33 },
		{ label: 'Feb', value: 22 },
		{ label: 'Mar', value: 80 },
		{ label: 'Apr', value: 12 },
		{ label: 'May', value: 15 },
		{ label: 'Jun', value: 65 },
		{ label: 'Jul', value: 44 },
		{ label: 'Aug', value: 20 },
		{ label: 'Sep', value: 22 },
		{ label: 'Oct', value: 95 },
		{ label: 'Nov', value: 12 },
		{ label: 'Dec', value: 6 },
	];

	horizBar = {
		values: [
			{ name: 'Palestine', percentage: '89' },
			{ name: 'Jordan', percentage: '30' },
		],
		name: 'dashboard.application_received_by_country',
	};

	funnelAnalytics = [
		{ value: 1200, label: 'Number Of Applications', percentage: '90' },
		{ value: 500, label: 'Reviewed', percentage: '65' },
		{ value: 200, label: 'Shortlisted', percentage: '40' },
		{ value: 300, label: 'Shared', percentage: '50' },
		{ value: 700, label: 'Interview', percentage: '75' },
		{ value: 1000, label: 'Selected', percentage: '85' },
	];
	constructor() {}
	ngOnInit(): void {}
}
