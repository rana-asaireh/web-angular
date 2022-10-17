import { Component, ContentChild, TemplateRef } from '@angular/core';

@Component({
	selector: 'hyr-primary-card-wrapper',
	templateUrl: './primary-card-wrapper.component.html',
	styleUrls: ['./primary-card-wrapper.component.scss'],
})
export class PrimaryCardWrapperComponent {
	@ContentChild('itemTemplate') itemTemplateRef!: TemplateRef<any>;
	constructor() {}
}
