import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
	selector: 'hyr-process-status-indicator',
	templateUrl: './process-status-indicator.component.html',
	styleUrls: ['./process-status-indicator.component.scss'],
})
export class ProcessStatusIndicatorComponent {
	@Input() message = '';
	@Input() canShowCancelButton = true;
	@Output() cancelButtonClicked = new EventEmitter();

	onCancelButtonClicked(): void {
		this.cancelButtonClicked.emit();
	}
}
