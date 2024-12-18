import { Component } from '@angular/core';

@Component({
	selector: 'hyr-job-seekers-experience-years-education-background',
	templateUrl: './job-seekers-experience-years-education-background.component.html',
	styleUrls: ['./job-seekers-experience-years-education-background.component.scss'],
})
export class JobSeekersExperienceYearsEducationBackgroundComponent {
	//TODO: this is dummy data, should be removed after integration
	barChartData = {
		labels: ['2006', '2007', '2008', '2009', '2010', '2011', '2012'],
		datasets: [
			{
				data: [65, 59, 80, 81, 56, 55, 40],
				label: 'Series A',
				//TODO: get system colors and generate it in way to support all chats type (create service and get it here) as default
				backgroundColor: ['#075169', '#8f5656', '#455f5f'],
				borderColor: ['#075169', '#8f5656', '#455f5f'],
				hoverBackgroundColor: ['#075169', '#8f5656', '#455f5f'],
				hoverBorderColor: ['#075169', '#8f5656', '#455f5f'],
			},
		],
	};

	barChartOptions = {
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
}
