import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, ParamMap } from '@angular/router';

@Component({
	selector: 'hyr-shared-job-uploaded-cvs-list-v2',
	templateUrl: './shared-job-uploaded-cvs-list-v2.component.html',
	styleUrls: ['./shared-job-uploaded-cvs-list-v2.component.scss'],
})
export class SharedJobUploadedCvsListV2Component implements OnInit {
	jobInfo = { jobId: '', jobTitle: '' };

	constructor(private route: ActivatedRoute) {}

	ngOnInit(): void {
		this.route.paramMap.subscribe((params: ParamMap) => {
			this.jobInfo.jobId = params.get('jobId') as string;
			this.jobInfo.jobTitle = params.get('jobTitle') as string;
		});
	}
}
