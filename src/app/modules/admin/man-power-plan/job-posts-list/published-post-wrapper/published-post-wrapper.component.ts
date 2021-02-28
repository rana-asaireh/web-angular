import { Component, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-published-post-wrapper',
	templateUrl: './published-post-wrapper.component.html',
	styleUrls: ['./published-post-wrapper.component.scss'],
})
export class PublishedPostWrapperComponent implements OnInit {
	jobPosts = [];
	filterSections = [];

	constructor() {}

	ngOnInit(): void {}

	filterFormSubmitted(event: any): void {
		console.log(event);
	}
}
