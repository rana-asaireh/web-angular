import { Component, Input, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-skeleton-loader',
	templateUrl: './skeleton-loader.component.html',
	styleUrls: ['./skeleton-loader.component.scss'],
})
export class SkeletonLoaderComponent implements OnInit {
	@Input() minHeight = '40px';
	@Input() rounded?: string = 'rounded';
	constructor() {}

	ngOnInit(): void {}
}
