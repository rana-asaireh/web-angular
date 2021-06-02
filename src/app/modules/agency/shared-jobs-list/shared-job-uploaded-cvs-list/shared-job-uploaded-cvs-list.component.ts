import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { Applicants } from '@shared/models/applicant';
import { AgencyService } from '../../service/agency.service';

@Component({
	selector: 'hyr-shared-job-uploaded-cvs-list',
	templateUrl: './shared-job-uploaded-cvs-list.component.html',
	styleUrls: ['./shared-job-uploaded-cvs-list.component.scss'],
})
export class SharedJobUploadedCvsListComponent implements OnInit {
	jobPostId = '';
	jobTitle = '';
	uploadedApplications!: Applicants;

	constructor(private agencyService: AgencyService, private route: ActivatedRoute) {}

	ngOnInit(): void {
		this.route.paramMap.subscribe((params: ParamMap) => {
			this.jobPostId = params.get('jobId') as string;
			this.jobTitle = params.get('jobTitle') as string;
			this.loadUploadedCVsList(this.jobPostId, 1, []);
		});
	}

	loadUploadedCVsList(jobPostId: string, page: number, params: { name: string; value: string }[]): void {
		this.agencyService.getUploadedApplicationsToJobPost(jobPostId, { page, params }).subscribe(data => {
			this.uploadedApplications = data;
			console.log(this.uploadedApplications);
		});
	}

	pageChanged({ page, filterParams }: any): void {
		this.loadUploadedCVsList(this.jobPostId, page, filterParams);
	}
}
