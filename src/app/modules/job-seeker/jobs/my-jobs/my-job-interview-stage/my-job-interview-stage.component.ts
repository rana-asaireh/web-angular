import { Component, Input, OnInit } from '@angular/core';
import { Applicant } from '@shared/models/applicant';
import { JobsService } from '../../services/jobs.service';

@Component({
	selector: 'hyr-my-job-interview-stage',
	templateUrl: './my-job-interview-stage.component.html',
	styleUrls: ['./my-job-interview-stage.component.scss'],
})
export class MyJobInterviewStageComponent implements OnInit {
	@Input() jobItem!: Applicant;
	constructor(private jobsService: JobsService) {}

	ngOnInit(): void {
		console.log(this.jobItem);
		this.loadInterview('60632efb10984b08c95f5d27');
	}

	loadInterview(id: string): void {
		this.jobsService.getInterview(id).subscribe(data => {
			console.log(data);
		});
	}
}
