import { Component, Input, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-job-post-item',
	templateUrl: './job-post-item.component.html',
	styleUrls: ['./job-post-item.component.scss'],
})
export class JobPostItemComponent implements OnInit {
	@Input() jobPost: any;
	constructor() {}

	ngOnInit(): void {}
}
