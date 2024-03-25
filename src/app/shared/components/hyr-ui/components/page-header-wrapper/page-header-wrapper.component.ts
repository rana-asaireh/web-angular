import { Component, ContentChild, EventEmitter, Input, Output, TemplateRef } from '@angular/core';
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
export class PageHeaderWrapperComponent {
	@Input() canShowSearch = false;
	@Input() canShowFilter = false;
	@Input() functionProvided = false;
	@Input() searchInputValue = '';
	@Input() title = '';
	@Input() searchSchema: FiltersSchema[] = [];
	@Input() searchData!: ElasticResponse;
	@Input() withDynamicFilter = false;
	@Input() websiteSettings!: WebsiteSettings;
	@Input() searchButton = false;
	@Input() defaultValues: { [key in string]: string } = {};
	@Input() isCandidateSearch = false;
	@Output() searchSubmit = new EventEmitter();
	@Output() resetSearch = new EventEmitter();
	@Output() filterClicked = new EventEmitter();
	@Output() TermUpdated = new EventEmitter();
	@ContentChild('item') itemTemplateRef!: TemplateRef<any>;
	@ContentChild('advancedSchemaFilterTemplate') advancedSchemaFilterTemplate!: TemplateRef<any>;
	isFilterShown = false;
	offcanvasSchema = { title: 'others.side_filter_new' };
	searchInputAndschemaBuilderFormGroup = new FormGroup({ term: new FormControl('') });
	isFilterLoaded = false;

	constructor(private filtersV2Service: FiltersV2Service) {}

	handelFilterButton() {
		this.isFilterShown = true;
		if (!this.isFilterLoaded) {
			this.isFilterLoaded = true;
		}
	}

	reset(event: FormGroup): void {
		if (this.canShowFilter) {
			this.filtersV2Service.resetFilters(event);
		}
		this.resetSearch.emit(event);
	}
}
