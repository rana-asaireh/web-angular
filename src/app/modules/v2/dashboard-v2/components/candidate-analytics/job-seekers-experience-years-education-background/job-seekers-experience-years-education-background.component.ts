import { Component } from '@angular/core';

@Component({
	selector: 'hyr-job-seekers-experience-years-education-background',
	templateUrl: './job-seekers-experience-years-education-background.component.html',
	styleUrls: ['./job-seekers-experience-years-education-background.component.scss'],
})
export class JobSeekersExperienceYearsEducationBackgroundComponent {
	public data = [
		{ label: 'MBA/BBA', value: 1.3 },
		{ label: 'B-Tech', value: 3.5 },
		{ label: 'B-Arch', value: 15 },
		{ label: 'M-Tech', value: 5.5 },
		{ label: 'BCA / MCA', value: 10.5 },
		{ label: 'BDS', value: 1.3 },
		{ label: 'MBBS', value: 5.5 },
		{ label: 'B.COM', value: 1.3 },
	];
	public maxValue = 15;
	public xAxisTicks: number[] = [0, 5, 10, 15];

	public barChartData = {
		labels: ['2006', '2007', '2008', '2009', '2010', '2011', '2012'],
		datasets: [
			{
				data: [65, 59, 80, 81, 56, 55, 40],
				label: 'Series A',
				backgroundColor: ['#075169', '#8f5656', '#455f5f'],
				borderColor: ['#075169', '#8f5656', '#455f5f'],
				hoverBackgroundColor: ['#075169', '#8f5656', '#455f5f'],
				hoverBorderColor: ['#075169', '#8f5656', '#455f5f'],
			},
		],
	};

	public barChartOptions: any = {
		responsive: true,
		indexAxis: 'y',
		scales: {
			x: {
				beginAtZero: true,
			},
		},
		plugins: {
			legend: {
				display: true,
				position: 'top',
			},
		},
	};
	public barChartLegend = true;
	public barChartPlugins = [];
}
