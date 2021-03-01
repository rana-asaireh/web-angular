import { Component, OnInit } from '@angular/core';
import { JobPostListService } from '../job-post-list.service';
import { Pagination } from 'src/app/shared/models/pagination.model';
import { PAGINATION_INITIALS } from 'src/app/shared/constants';
import { ToastService } from 'src/app/shared/services/toast/toast.service';
import { TOAST_DEFAULT_DELAY } from 'src/app/shared/constants';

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
	pagination: Pagination = PAGINATION_INITIALS;

	constructor(private jobPostListService: JobPostListService, private toastService: ToastService) {}

	ngOnInit(): void {
		this.loadPublishedPosts();
	}

	loadPublishedPosts(): void {
		this.jobPostListService.getJobPosts({ page: this.pagination.page, published: true }).subscribe(
			(data: any) => {
				this.jobPosts = data.docs;
				this.setPagination(data.page, data.totalDocs, data.limit);
			},
			(error: any) => {
				this.toastService.show(error?.error?.message, {
					classname: 'bg-danger text-light',
					delay: TOAST_DEFAULT_DELAY,
				});
			},
		);
	}

	changePage(event: any): void {
		this.setPagination(event, this.pagination.collectionSize, this.pagination.pageSize);
		this.loadPublishedPosts();
	}

	setPagination(page: number, collectionSize: number, pageSize: number): void {
		if (this.pagination) {
			this.pagination.page = page;
			this.pagination.collectionSize = collectionSize;
			this.pagination.pageSize = pageSize;
		} else {
			this.pagination = PAGINATION_INITIALS;
		}
	}

	filterFormSubmitted(event: any): void {
		console.log(event);
	}
}
