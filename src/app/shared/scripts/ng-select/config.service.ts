import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class NgSelectConfig {
	placeholder: any;
	notFoundText = 'No items found';
	typeToSearchText = 'Type to search';
	addTagText = 'Add item';
	loadingText = 'Loading...';
	clearAllText = 'Clear all';
	disableVirtualScroll = true;
	openOnEnter = true;
	appendTo: any;
	bindValue: any;
	bindLabel: any;
	appearance = 'underline';
	clearSearchOnAdd: any;
}
