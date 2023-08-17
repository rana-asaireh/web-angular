import { Component, ContentChild, TemplateRef } from '@angular/core';

@Component({
	selector: 'hyr-flat-card-wrapper',
	templateUrl: './flat-card-wrapper.component.html',
	styleUrls: ['./flat-card-wrapper.component.scss'],
})
export class FlatCardWrapperComponent {
	@ContentChild('flatItemTemplate') flatItemTemplateRef!: TemplateRef<any>;
	constructor() {}
}
