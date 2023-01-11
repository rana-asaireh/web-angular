import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { JOB_POST_GENERAL } from '@shared/constants/general';
import { CONTROLLER_TYPES } from '@shared/constants/inputs';
import { SelectedCategory } from '@shared/models/tag.model';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';

@Component({
	selector: 'hyr-search-input',
	templateUrl: './search-input.component.html',
	styleUrls: ['./search-input.component.scss'],
})
export class SearchInputComponent implements OnChanges {
	inputSchema: InputBase = {
		value: '',
		controlType: CONTROLLER_TYPES.TEXTBOX,
		key: JOB_POST_GENERAL.TERM,
		label: '',
		placeholder: 'fields_list.search',
		validation: {},
		type: '',
		options: [],
		config: {
			textInputSize: 'form-control-lg',
		},
	};
	searchInputFormGroup = new FormGroup({
		term: new FormControl(''),
	});
	searchInputValue = '';
	@Input() canShowSearch = false;
	@Input() canShowFilter = false;
	@Input() functionProvided = false;
	@Input() isHandleSelectedTags = false;
	@Output() resetSearch = new EventEmitter();
	@Output() filterClicked = new EventEmitter();
	@Output() TermUpdated = new EventEmitter();

	constructor(private filtersV2Service: FiltersV2Service) {}

	ngOnChanges(): void {
		this.searchInputFormGroup.get(JOB_POST_GENERAL.TERM)?.patchValue(this.filtersV2Service.setSearchInputValue());
	}
	searchSubmit(event: FormGroup): void {
		if (this.functionProvided) {
			return this.TermUpdated.emit({ term: event?.value?.term });
		}
		if (!this.searchInputValue || this.searchInputValue === '') {
			this.filtersV2Service.submitSearch({ key: 'q', value: 1 });
		}
		const value = event?.value?.term;
		this.filtersV2Service.submitSearch({ key: JOB_POST_GENERAL.QUERY, value });

		if (this.isHandleSelectedTags) {
			const selectedCategory: SelectedCategory = {
				key: JOB_POST_GENERAL.QUERY,
				tags: [{ label: JOB_POST_GENERAL.QUERY.toLowerCase(), id: value, value }],
				value,
			};
			this.filtersV2Service.updateSelectedCategories([selectedCategory]);
		}
	}
}
