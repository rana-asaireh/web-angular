import { Component, OnInit } from '@angular/core';
import { JobPostListService } from '../job-post-list.service';
@Component({
	selector: 'hyr-published-post-wrapper',
	templateUrl: './published-post-wrapper.component.html',
	styleUrls: ['./published-post-wrapper.component.scss'],
})
export class PublishedPostWrapperComponent implements OnInit {
	jobPosts = [
		{
			number: 55,
			title: 'tt',
			sector: 'tt',
			country: 'hh',
			city: 'city',
			posted_by: 'fff',
			status: 'Published - Active',
		},
	];
	filterSections = [];

	constructor(private jobPostListService: JobPostListService) {}

	ngOnInit(): void {}

	loadPublishedPosts(): void {
		this.jobPostListService.getJobPosts({}).subscribe(
			() => {},
			() => {},
		); // to be changed
	}

	filterFormSubmitted(event: any): void {
		console.log(event);
	}
}
