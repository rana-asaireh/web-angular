import { Component, Input, OnInit } from '@angular/core';
import { JobPostGETModel } from '@shared/models/job-post.model';

@Component({
	selector: 'hyr-public-job-list-item',
	templateUrl: './public-job-list-item.component.html',
	styleUrls: ['./public-job-list-item.component.scss'],
})
export class PublicJobListItemComponent implements OnInit {
	@Input() jobPost: JobPostGETModel | null = null;

	constructor() {}

	ngOnInit(): void {}
}
