import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { RoutingDoc } from '@shared/models/routing-doc';

@Component({
	selector: 'hyr-routing-doc-preview',
	templateUrl: './routing-doc-preview.component.html',
	styleUrls: ['./routing-doc-preview.component.scss'],
})
export class RoutingDocPreviewComponent implements OnInit {
	@Output() exitPreviewClicked = new EventEmitter<any>();
	@Input() routingDocItemDetails: RoutingDoc = {
		_id: '',
		name: '',
		content: '',
		deleted: false,
	};

	constructor() {}

	ngOnInit(): void {}

	exitPreview(): void {
		this.exitPreviewClicked.emit();
	}
}
