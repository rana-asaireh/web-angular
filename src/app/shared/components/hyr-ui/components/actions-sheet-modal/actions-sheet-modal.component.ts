import { Component, Input, Output, EventEmitter } from '@angular/core';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';

@Component({
	selector: 'hyr-actions-sheet-modal',
	templateUrl: './actions-sheet-modal.component.html',
	styleUrls: ['./actions-sheet-modal.component.scss'],
})
export class ActionsSheetModalComponent {
	@Input() actionsList?: { icon: string; label: string; key: string }[];
	@Output() actionClicked = new EventEmitter();
	modalSchema: ModalWrapper = {
		type: 'info',
	};

	constructor() {}
}
