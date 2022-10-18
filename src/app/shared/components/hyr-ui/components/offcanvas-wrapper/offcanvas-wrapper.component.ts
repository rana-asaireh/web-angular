import { Component, ContentChild, EventEmitter, Input, Output, TemplateRef } from '@angular/core';
import { OffcanvasWrapper } from '@shared/models/offcanvas.modal';

@Component({
	selector: 'hyr-offcanvas-wrapper',
	templateUrl: './offcanvas-wrapper.component.html',
	styleUrls: ['./offcanvas-wrapper.component.scss'],
})
export class OffcanvasWrapperComponent {
	@Input() offcanvasSchema!: OffcanvasWrapper;
	@ContentChild('itemTemplate') itemTemplateRef!: TemplateRef<any>;
	@Output() offcanvasClicked = new EventEmitter<any>();
	@Input() isCanvasOpen!: boolean;
	constructor() {}
}
