import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { CONTROLLER_TYPES } from '@shared/constants/inputs';

@Component({
	selector: 'hyr-search-input-wrapper',
	templateUrl: './search-input-wrapper.component.html',
	styleUrls: ['./search-input-wrapper.component.scss'],
})
export class SearchInputWrapperComponent implements OnInit {
	@Output() resetSearch = new EventEmitter();
	@Output() searchSubmitted = new EventEmitter();

	formGroup = new FormGroup({
		term: new FormControl(''),
	});
	inputSchema: InputBase = {
		value: '',
		controlType: CONTROLLER_TYPES.TEXTBOX,
		key: 'term',
		label: '',
		placeholder: 'Search',
		validation: {},
		type: '',
		options: [],
		config: {},
	};

	constructor(private router: Router, private route: ActivatedRoute) {}

	ngOnInit(): void {}

	searchSubmit(event: any) {
		//if (event.value && event.value?.['term']) {
		this.router.navigate([], {
			relativeTo: this.route,
			queryParams: event.value,
			queryParamsHandling: 'merge',
			skipLocationChange: false,
			replaceUrl: true,
		});
		//}
	}
}
