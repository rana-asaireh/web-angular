import { HttpClient } from '@angular/common/http';
import { Injectable, Input } from '@angular/core';
import { AbstractControl, FormGroup } from '@angular/forms';
import { NgbModal, ModalDismissReasons, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ModalComponent } from 'src/app/shared/components/modal/modal.component';
import { CreatePopupComponent } from './popup.component';

@Injectable({
	providedIn: 'root',
})
export class DropdownValuesPopupService {
	closeResult: string = '';
	constructor(private modalService: NgbModal) {}
	openCreatePopup(
		header: string,
		inputs: {
			inputName: string;
			inputValue: string;
		}[],
	): NgbModalRef {
		const modalReference = this.modalService.open(CreatePopupComponent, { ariaLabelledBy: 'modal-basic-title' });
		modalReference.componentInstance.inputs = inputs;
		modalReference.componentInstance.header = header;
		return modalReference;
	}

	openDeleteConfirmation(header: string, message: string): NgbModalRef {
		const modalReference = this.modalService.open(ModalComponent, { ariaLabelledBy: 'modal-basic-title' });
		modalReference.componentInstance.header = header;
		modalReference.componentInstance.body = message;
		return modalReference;
	}
}
