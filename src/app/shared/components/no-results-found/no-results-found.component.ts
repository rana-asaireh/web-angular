import { Component, ContentChild, Input, OnInit, TemplateRef } from '@angular/core';

@Component({
	selector: 'hyr-no-results-found',
	templateUrl: './no-results-found.component.html',
	styleUrls: ['./no-results-found.component.scss'],
})
export class NoResultsFoundComponent implements OnInit {
	@Input() noResultsFound = false;
	@Input() label = '';
	@Input() wraperClasses = '';
	@Input() labelClasses = '';
	@Input() icon = {
		size: 'fs-40',
		name: 'manage_search',
	};
	@Input() message = '';
	@Input() isShowNoFoundmessage = true;
	@ContentChild('customTemplate') customTemplateRef!: TemplateRef<any>;
	constructor() {}

	ngOnInit(): void {}
}
