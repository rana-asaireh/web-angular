import { Component, OnInit } from '@angular/core';
import { JobSubmitV2Service } from '@v2/jobs-v2/job-submit-v2/services/job-submit-v2.service';
import { FormGroup } from '@angular/forms';

@Component({
	selector: 'hyr-job-submit-v2',
	templateUrl: './job-submit-v2.component.html',
	styleUrls: ['./job-submit-v2.component.scss'],
})
export class JobSubmitV2Component implements OnInit {
	jobSubmitSchema = this.jobSubmitServiceV2.mz;
	form = new FormGroup({});
	utils = this.jobSubmitServiceV2.utils;
	constructor(private jobSubmitServiceV2: JobSubmitV2Service) {}

	ngOnInit(): void {}
}
