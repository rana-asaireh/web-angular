import { ChangeDetectorRef, Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { JOB_POST_GENERAL } from '@shared/constants/general';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';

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
	@Input() formGroup = new FormGroup({});
	@Output() resetSearch = new EventEmitter();
	@Output() filterClicked = new EventEmitter();
	@Output() termUpdated = new EventEmitter();
	inputSchema: DynamicInput = {
		value: '',
		key: JOB_POST_GENERAL.TERM,
		label: '',
		placeholder: 'fields_list.search',
		options: [],
		config: {
			hideTopLabel: true,
		},
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
	};
	searchInputValue = '';

	constructor(
		private filtersV2Service: FiltersV2Service,
		private paginationService: PaginationService,
		private ref: ChangeDetectorRef,
	) {}

	ngOnChanges(): void {
		this.ref.detectChanges();
		this.formGroup.patchValue({ term: this.value ? this.value : this.filtersV2Service.setSearchInputValue() });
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
		this.resetSearch.emit(this.formGroup);
		this.paginationService.resetPage();
	}
}
