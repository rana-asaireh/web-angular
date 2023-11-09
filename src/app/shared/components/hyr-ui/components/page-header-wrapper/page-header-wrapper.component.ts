import { Component, ContentChild, EventEmitter, Input, Output, TemplateRef } from '@angular/core';

@Component({
	selector: 'hyr-page-header-wrapper',
	templateUrl: './page-header-wrapper.component.html',
	styleUrls: ['./page-header-wrapper.component.scss'],
})
export class PageHeaderWrapperComponent {
	@ContentChild('item') itemTemplateRef!: TemplateRef<any>;
	@Input() canShowSearch = false;
	@Input() canShowFilter = false;
	@Input() functionProvided = false;
	@Input() searchInputValue = '';
	@Input() title = '';
	@Output() resetSearch = new EventEmitter();
	@Output() filterClicked = new EventEmitter();
	@Output() TermUpdated = new EventEmitter();
	constructor() {}
}
