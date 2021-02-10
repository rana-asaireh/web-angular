import { Component, OnInit, ViewChild } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { JobPostSubmitComponent } from './job-post-submit/job-post-submit.component';

@Component({
	selector: 'hyr-job-posts-list',
	templateUrl: './job-posts-list.component.html',
	styleUrls: ['./job-posts-list.component.scss'],
})
export class JobPostsListComponent implements OnInit {
	@ViewChild('nav') ngbNav: any;
	activeTab = 'budgeted_vacancies';
	posts: any[] = [];

	constructor(private modalService: NgbModal) {}

	ngOnInit(): void {}

	loadPosts(): void {}

	openJobPostSubmit(): void {
		const modalReference = this.modalService.open(JobPostSubmitComponent, { size: 'xl' });
		modalReference.result.then(
			() => {
				this.loadPosts();
			},
			() => {},
		);
	}
}
