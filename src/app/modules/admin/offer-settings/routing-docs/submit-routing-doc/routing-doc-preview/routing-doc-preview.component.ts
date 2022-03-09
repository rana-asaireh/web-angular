import { Component, EventEmitter, Input, Output } from '@angular/core';
import { RoutingDoc } from '@shared/models/routing-doc';

@Component({
	selector: 'hyr-routing-doc-preview',
	templateUrl: './routing-doc-preview.component.html',
	styleUrls: ['./routing-doc-preview.component.scss'],
})
export class RoutingDocPreviewComponent {
	@Input() routingDocItemDetails: RoutingDoc = {
		_id: '',
		name: '',
		content: '',
		deleted: false,
	};
	@Output() exitPreviewClicked = new EventEmitter<any>();

	constructor() {}

	exitPreview(): void {
		this.exitPreviewClicked.emit();
	}
}
