import { Component, ContentChild, EventEmitter, Input, Output, TemplateRef } from '@angular/core';
import { OffcanvasWrapper } from '@shared/models/offcanvas.modal';
import { canvasSize } from '@shared/models/ui.model';

@Component({
	selector: 'hyr-offcanvas-wrapper',
	templateUrl: './offcanvas-wrapper.component.html',
	styleUrls: ['./offcanvas-wrapper.component.scss'],
})
export class OffcanvasWrapperComponent {
	@Input() offcanvasSchema!: OffcanvasWrapper;
	@Input() isCanvasOpen!: boolean;
	@Input() size: canvasSize = 'canvas-sm';
	@Input() isFooterShown = false;
	@Output() offcanvasClicked = new EventEmitter<any>();
	@ContentChild('itemTemplate') itemTemplateRef!: TemplateRef<any>;
	@ContentChild('footerTemplate') footerTemplateRef!: TemplateRef<any>;

	constructor() {}

	clicked($event: MouseEvent): void {
		if (($event.target as HTMLElement)?.classList.contains('offcanvas-container')) {
			this.offcanvasClicked.emit();
		}
	}
}
