import { Component, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-application-process-logs',
	templateUrl: './application-process-logs.component.html',
	styleUrls: ['./application-process-logs.component.scss'],
})
export class ApplicationProcessLogsComponent implements OnInit {
	logs = [
		{
			action: 'has moved to selected',
			by: 'Roshan James',
			at: new Date(),
			details: 'his profile is fit for the job post',
		},
		{
			action: 'has moved to selected',
			by: 'Roshan James',
			at: new Date(),
			details: 'his profile is fit for the job post',
		},
		{
			action: 'has moved to selected',
			by: 'Roshan James',
			at: new Date(),
			details: 'his profile is fit for the job post',
		},
		{
			action: 'has moved to selected',
			by: 'Roshan James',
			at: new Date(),
			details: 'his profile is fit for the job post',
		},
		{
			action: 'has moved to selected',
			by: 'Roshan James',
			at: new Date(),
			details: 'his profile is fit for the job post',
		},
		{
			action: 'has moved to selected',
			by: 'Roshan James',
			at: new Date(),
			details: 'his profile is fit for the job post',
		},
	];

	constructor() {}

	ngOnInit(): void {}
}
