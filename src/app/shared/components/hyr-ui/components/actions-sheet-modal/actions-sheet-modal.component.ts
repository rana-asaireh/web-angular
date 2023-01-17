import { Component, Input, Output, EventEmitter } from '@angular/core';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { SheetModalActionsList } from '@shared/models/actions-sheet-modal';

@Component({
	selector: 'hyr-actions-sheet-modal',
	templateUrl: './actions-sheet-modal.component.html',
	styleUrls: ['./actions-sheet-modal.component.scss'],
})
export class ActionsSheetModalComponent {
	@Input() actionsList?: SheetModalActionsList;
	@Output() actionClicked = new EventEmitter();
	modalSchema: ModalWrapper = {
		type: 'info',
	};

	constructor() {}
}
