import { Component, ContentChild, EventEmitter, Input, Output, TemplateRef } from '@angular/core';

@Component({
	selector: 'hyr-scrollable-container-wrapper',
	templateUrl: './scrollable-container-wrapper.component.html',
	styleUrls: ['./scrollable-container-wrapper.component.scss'],
})
export class ScrollableContainerWrapperComponent {
	@ContentChild('itemTemplate') itemTemplateRef!: TemplateRef<any>;
	@Input() hasNextPage? = false;
	@Input() withPadding = true;
	@Input() rounded = false;
	@Input() roundMarginMoreToLeft = false;
	@Output() scrolledToEnd = new EventEmitter();

	constructor() {}

	onContainerScroll($event: { target: EventTarget | null }): void {
		if ($event?.target) {
			const containerDiv = $event.target as HTMLDivElement;
			if (
				Math.ceil(containerDiv.offsetHeight + containerDiv.scrollTop) >= containerDiv.scrollHeight &&
				this.hasNextPage
			) {
				this.scrolledToEnd.emit();
			}
		}
	}
}
