import { Component, ContentChild, Input, TemplateRef } from '@angular/core';

@Component({
	selector: 'hyr-fade-card-wrapper',
	templateUrl: './fade-card-wrapper.component.html',
	styleUrls: ['./fade-card-wrapper.component.scss'],
})
export class FadeCardWrapperComponent {
	@ContentChild('bodyTemplate') bodyTemplateRef!: TemplateRef<any>;
	@Input() withPadding = true;
	@Input() showHeader = true;

	constructor() {}
}
