import { Component, Input, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-no-results-found',
	templateUrl: './no-results-found.component.html',
	styleUrls: ['./no-results-found.component.scss'],
})
export class NoResultsFoundComponent implements OnInit {
	@Input() noResultsFound = false;
	@Input() label = 'others.no_results_found';
	@Input() wraperClasses = '';
	@Input() labelClasses = '';
	@Input() icon = {
		size: 'fs-40',
		name: 'manage_search',
	};

	constructor() {}

	ngOnInit(): void {}
}
