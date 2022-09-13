import { Component, EventEmitter, OnInit, Output } from '@angular/core';

@Component({
	selector: 'hyr-search-input',
	templateUrl: './search-input.component.html',
	styleUrls: ['./search-input.component.scss'],
})
export class SearchInputComponent implements OnInit {
	@Output() resetSearch = new EventEmitter();

	constructor() {}

	ngOnInit(): void {}
}
