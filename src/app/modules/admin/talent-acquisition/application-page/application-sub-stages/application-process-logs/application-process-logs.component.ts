import { Component, Input, OnInit } from '@angular/core';
import { Applicant } from '@shared/models/applicant';

@Component({
	selector: 'hyr-application-process-logs',
	templateUrl: './application-process-logs.component.html',
	styleUrls: ['./application-process-logs.component.scss'],
})
export class ApplicationProcessLogsComponent implements OnInit {
	@Input() application!: Applicant;
	logs: any[] = [];

	constructor() {}

	ngOnInit(): void {
		this.logs = this.application.process_logs;
		console.log(this.logs);
	}
}
