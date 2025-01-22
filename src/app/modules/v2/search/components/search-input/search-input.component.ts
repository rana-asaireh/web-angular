import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { JOB_POST_GENERAL } from '@shared/constants/general';
import { CONTROLLER_TYPES } from '@shared/constants/inputs';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';
import { MAX_INPUT_CHARACTERS_LIMIT } from '@shared/constants/inputs';

@Component({
	selector: 'hyr-search-input',
	templateUrl: './search-input.component.html',
	styleUrls: ['./search-input.component.scss'],
})
export class SearchInputComponent implements OnChanges {
	@Input() canShowSearch = false;
	@Input() canShowFilter = false;
	@Input() functionProvided = false;
	@Input() value = '';
	@Input() searchInputFormGroup = new FormGroup({ term: new FormControl('') });
	@Output() resetSearch = new EventEmitter();
	@Output() filterClicked = new EventEmitter();
	@Output() termUpdated = new EventEmitter();
	inputSchema: InputBase = {
		value: '',
		controlType: CONTROLLER_TYPES.TEXTBOX,
		key: JOB_POST_GENERAL.TERM,
		label: '',
		placeholder: 'fields_list.search',
		validation: {
			maxNumberLength: MAX_INPUT_CHARACTERS_LIMIT,
		},
		type: '',
		options: [],
		config: {
			hideTopLabel: true,
		},
	};
	searchInputValue = '';

	constructor(private filtersV2Service: FiltersV2Service, private paginationService: PaginationService) {}

	ngOnChanges(): void {
		this.searchInputFormGroup
			.get(JOB_POST_GENERAL.TERM)
			?.patchValue(this.value ? this.value : this.filtersV2Service.setSearchInputValue());
	}

	searchSubmit(event: FormGroup): void {
		const value = event?.value?.term?.trim();
		if (this.functionProvided) {
			return this.termUpdated.emit({ term: value });
		}
		if (!this.searchInputValue || this.searchInputValue === '') {
			this.filtersV2Service.submitSearch({ key: 'q', value: 1 });
		}
		this.filtersV2Service.submitSearch({ key: JOB_POST_GENERAL.TERM, value });
	}

	resetSearchClicked(): void {
		this.resetSearch.emit(this.searchInputFormGroup);
		this.paginationService.resetPage();
	}
}
