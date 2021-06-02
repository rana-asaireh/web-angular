import { Component, OnInit } from '@angular/core';
import { AgencyService } from '../../service/agency.service';

@Component({
	selector: 'hyr-shared-job-uploaded-cvs-list',
	templateUrl: './shared-job-uploaded-cvs-list.component.html',
	styleUrls: ['./shared-job-uploaded-cvs-list.component.scss'],
})
export class SharedJobUploadedCvsListComponent implements OnInit {
	jobPostId = '';

	constructor(private agencyService: AgencyService) {}

	ngOnInit(): void {}

	loadUploadedCVsList(jobPostId: string, page: number, params: { name: string; value: string }[]): void {
		this.agencyService.getUploadedApplicationsToJobPost(jobPostId, { page, params }).subscribe(data => {
			console.log(data);
		});
	}
}
