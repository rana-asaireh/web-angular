import { Component, OnInit } from '@angular/core';
import { Location } from '@angular/common';

@Component({
	selector: 'hyr-candidate-search-page',
	templateUrl: './candidate-search-page.component.html',
	styleUrls: ['./candidate-search-page.component.scss'],
})
export class CandidateSearchPageComponent implements OnInit {
	constructor(private location: Location) {}

	ngOnInit(): void {}

	goBack(): void {
		this.location.back();
	}
}
