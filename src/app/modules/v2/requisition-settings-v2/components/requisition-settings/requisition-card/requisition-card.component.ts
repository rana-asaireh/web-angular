import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
	selector: 'hyr-requisition-card',
	templateUrl: './requisition-card.component.html',
	styleUrls: ['./requisition-card.component.scss'],
})
export class RequisitionCardComponent {
	@Input() selected = false;
	@Input() label!: string;
	@Input() icon!: string;
	@Output() itemClicked = new EventEmitter<void>();
}
