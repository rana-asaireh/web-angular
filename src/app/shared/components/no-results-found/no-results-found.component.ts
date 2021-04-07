import { Component, Input, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-no-results-found',
	templateUrl: './no-results-found.component.html',
	styleUrls: ['./no-results-found.component.scss'],
})
export class NoResultsFoundComponent implements OnInit {
	@Input() noResultsFound = false;

	constructor() {}

	ngOnInit(): void {}
}
