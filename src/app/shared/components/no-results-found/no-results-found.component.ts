import { Component, ContentChild, Input, TemplateRef } from '@angular/core';

@Component({
	selector: 'hyr-no-results-found',
	templateUrl: './no-results-found.component.html',
	styleUrls: ['./no-results-found.component.scss'],
})
export class NoResultsFoundComponent {
	@Input() noResultsFound = false;
	@Input() label = 'others.no_results_found';
	@Input() wraperClasses = '';
	@Input() labelClasses = '';
	@Input() icon = {
		size: 'fs-40',
		name: 'manage_search',
	};
	@Input() secondaryLabel = '';
	@Input() isShowNoFoundmessage = true;
	@Input() withMinVH100 = true;
	@Input() withPadding = true;
	@Input() iconWithBackground = true;
	@Input() withH100 = false;
	@ContentChild('customTemplate') customTemplateRef!: TemplateRef<any>;
}
