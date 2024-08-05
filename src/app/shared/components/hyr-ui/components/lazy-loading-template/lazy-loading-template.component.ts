import { Component, ContentChild, Input, TemplateRef } from '@angular/core';
import { LAZY_LOADING_SECTION } from '@shared/constants/general';
import { ApiItemData } from '@shared/models/lazy-loading-modal';

@Component({
	selector: 'hyr-lazy-loading-template',
	templateUrl: './lazy-loading-template.component.html',
	styleUrls: ['./lazy-loading-template.component.scss'],
})
export class LazyLoadingTemplateComponent {
	@Input() sectionData!: ApiItemData;
	@ContentChild('contentTemplate') contentTemplate!: TemplateRef<any>;
	@ContentChild('skeletonTemplate') skeletonTemplate!: TemplateRef<any>;
	@ContentChild('errorTemplate') errorTemplate!: TemplateRef<any>;
	LAZY_LOADING_SECTION = LAZY_LOADING_SECTION;
}
