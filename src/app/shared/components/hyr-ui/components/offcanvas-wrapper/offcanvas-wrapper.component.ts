import { Component, ContentChild, EventEmitter, Input, Output, TemplateRef } from '@angular/core';
import { OffcanvasWrapper } from '@shared/models/offcanvas.modal';

@Component({
	selector: 'hyr-offcanvas-wrapper',
	templateUrl: './offcanvas-wrapper.component.html',
	styleUrls: ['./offcanvas-wrapper.component.scss'],
})
export class OffcanvasWrapperComponent {
	@Input() offcanvasSchema!: OffcanvasWrapper;
	@Input() isCanvasOpen!: boolean;
	@Output() offcanvasClicked = new EventEmitter<any>();
	@ContentChild('itemTemplate') itemTemplateRef!: TemplateRef<any>;

	constructor() {}

	clicked($event: MouseEvent): void {
		if (($event.target as HTMLElement)?.classList.contains('offcanvas-container')) {
			this.offcanvasClicked.emit();
		}
	}
}
