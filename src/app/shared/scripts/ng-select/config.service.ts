import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class NgSelectConfig {
	placeholder: any;
	notFoundText = 'others.no_items_found';
	typeToSearchText = 'others.type_to_search';
	addTagText = 'others.add_item';
	loadingText = 'others.loading';
	clearAllText = 'others.clear_all';
	disableVirtualScroll = true;
	openOnEnter = true;
	appendTo: any;
	bindValue: any;
	bindLabel: any;
	appearance = 'underline';
	clearSearchOnAdd: any;
}
