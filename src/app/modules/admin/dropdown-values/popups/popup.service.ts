import { Injectable } from '@angular/core';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { CreatePopupComponent } from './popup.component';

@Injectable({
	providedIn: 'root',
})
export class DropdownValuesPopupService {
	closeResult = '';
	constructor(private modalService: NgbModal) {}
	openCreatePopup(
		header: string,
		inputs: {
			inputName: string;
			inputValue: string;
            fields?: any;
		}[],
	): NgbModalRef {
		const modalReference = this.modalService.open(CreatePopupComponent);
		modalReference.componentInstance.inputs = inputs;
		modalReference.componentInstance.header = header;
		return modalReference;
	}

	openDeleteConfirmation(header: string, message: string): NgbModalRef {
		const modalReference = this.modalService.open(ModalComponent);
		modalReference.componentInstance.header = header;
		modalReference.componentInstance.body = message;
		return modalReference;
	}
}
