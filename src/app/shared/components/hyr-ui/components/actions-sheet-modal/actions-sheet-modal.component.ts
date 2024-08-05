import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { SheetModalActionsList } from '@shared/models/actions-sheet-modal';

@Component({
	selector: 'hyr-actions-sheet-modal',
	templateUrl: './actions-sheet-modal.component.html',
	styleUrls: ['./actions-sheet-modal.component.scss'],
})
export class ActionsSheetModalComponent implements OnInit {
	@Input() actionsList?: SheetModalActionsList;
	@Input() header = 'man_power_plan.actions';
	@Output() actionClicked = new EventEmitter();
	modalSchema: ModalWrapper = {
		type: 'info',
	};

	constructor(private modal: NgbActiveModal) {}
	ngOnInit(): void {
		this.modalSchema.title = this.header || '';
	}
	actionClickedFunction(action: { icon: string; label: string; key: string }): void {
		this.actionClicked.emit({ action });
		this.modal.close();
	}
}
