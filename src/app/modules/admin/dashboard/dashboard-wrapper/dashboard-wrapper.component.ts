import { Component, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-dashboard-wrapper',
	templateUrl: './dashboard-wrapper.component.html',
	styleUrls: ['./dashboard-wrapper.component.scss'],
})
export class DashboardWrapperComponent implements OnInit {
	constructor() {}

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

	ngOnInit(): void {}
}
