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
	@Output() scrolledToEnd = new EventEmitter();

	onContainerScroll($event: { target: EventTarget | null }): void {
		if ($event?.target) {
			const containerDiv = $event.target as HTMLDivElement;
			const threshold = 5;
			if (
				Math.ceil(containerDiv.offsetHeight + containerDiv.scrollTop) >=
					containerDiv.scrollHeight - threshold &&
				this.hasNextPage
			) {
				this.scrolledToEnd.emit();
			}
		}
	}
}
