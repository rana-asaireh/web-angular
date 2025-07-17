import { Component, ContentChild, EventEmitter, Input, OnChanges, Output, TemplateRef } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { ElasticResponse } from '@shared/models/elastic.model';
import { FiltersSchema } from '@shared/models/filters-schema.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';

@Component({
	selector: 'hyr-page-header-wrapper',
	templateUrl: './page-header-wrapper.component.html',
	styleUrls: ['./page-header-wrapper.component.scss'],
})
export class PageHeaderWrapperComponent implements OnChanges {
	@Input() canShowSearch = false;
	@Input() canShowFilter = false;
	@Input() functionProvided = false;
	@Input() searchInputValue = '';
	@Input() title = '';
	@Input() showSearchHint = false;
	@Input() searchSchema: FiltersSchema[] = [];
	@Input() searchData!: ElasticResponse;
	@Input() withDynamicFilter = false;
	@Input() websiteSettings!: WebsiteSettings;
	@Input() searchButton = false;
	@Input() defaultValues: { [key in string]: string } = {};
	@Input() isCandidateSearch = false;
	@Input() customizedFilter = false;
	@Input() listOfCustomizedFilters?: { [key: string]: boolean };
	@Input() excludedFiltersFromRest?: string[];
	@Output() searchSubmit = new EventEmitter();
	@Output() resetSearch = new EventEmitter();
	@Output() filterClicked = new EventEmitter();
	@Output() TermUpdated = new EventEmitter();
	@ContentChild('item') itemTemplateRef!: TemplateRef<any>;
	@ContentChild('advancedSchemaFilterTemplate') advancedSchemaFilterTemplate!: TemplateRef<any>;
	isFilterShown = false;
	offcanvasSchema = { title: 'others.side_filter_new' };
	searchInputAndSchemaBuilderFormGroup = new FormGroup({ term: new FormControl('') });
	isFilterLoaded = false;
	hideFilterButton = false;
	constructor(private filtersV2Service: FiltersV2Service) {}

	ngOnChanges() {
		if (this.customizedFilter) {
			this.canShowFilter = this.checkIfFilterSectionsAreEmpty();
		}
	}

	handelFilterButton() {
		this.filterClicked.emit();
		this.isFilterShown = true;
		if (!this.isFilterLoaded) {
			this.isFilterLoaded = true;
		}
	}

	reset(event: FormGroup): void {
		this.filtersV2Service.resetFilters(event);
		this.resetSearch.emit(event);
	}

	checkIfFilterSectionsAreEmpty(): boolean {
		if (this.listOfCustomizedFilters) {
			return Object.values(this.listOfCustomizedFilters).some(value => {
				return value;
			});
		}
		return true;
	}
}
