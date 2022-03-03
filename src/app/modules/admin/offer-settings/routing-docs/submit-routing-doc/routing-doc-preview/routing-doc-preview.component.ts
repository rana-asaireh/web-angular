import { Component, EventEmitter, Input, Output } from '@angular/core';
import { RoutingDoc } from '@shared/models/routing-doc';

@Component({
	selector: 'hyr-routing-doc-preview',
	templateUrl: './routing-doc-preview.component.html',
	styleUrls: ['./routing-doc-preview.component.scss'],
})
export class RoutingDocPreviewComponent {
	@Output() exitPreviewClicked = new EventEmitter<any>();
	@Input() routingDocItemDetails: RoutingDoc = {
		_id: '',
		name: '',
		content: '',
		deleted: false,
	};

	constructor() {}

	exitPreview(): void {
		this.exitPreviewClicked.emit();
	}
}
