import { Component, Input, OnInit } from '@angular/core';
import { CommonKeyword } from '@shared/models/dashboard-data.model';

@Component({
	selector: 'hyr-top-words-search',
	templateUrl: './top-words-search.component.html',
	styleUrls: ['./top-words-search.component.scss'],
})
export class TopWordsSearchComponent implements OnInit {
	@Input() keywordsList: CommonKeyword[] | undefined = [];

	constructor() {}

	ngOnInit(): void {}
}
