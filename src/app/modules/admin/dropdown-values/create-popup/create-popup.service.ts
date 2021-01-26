import { HttpClient } from '@angular/common/http';
import { Injectable, Input } from '@angular/core';
import { AbstractControl, FormGroup } from '@angular/forms';
import { NgbModal, ModalDismissReasons, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { CreatePopupComponent } from './create-popup.component';

@Injectable({
	providedIn: 'root',
})
export class DropdownValuesCreatePopupService {
	closeResult: string = '';
	constructor(private modalService: NgbModal) {}
	open(
		header: string,
		inputs: string[],
		callBack: (result: ModalDismissReasons | AbstractControl['value']) => void,
	): NgbModalRef {
		const modalReference = this.modalService.open(CreatePopupComponent, { ariaLabelledBy: 'modal-basic-title' });
		modalReference.componentInstance.inputs = inputs;
		modalReference.componentInstance.header = header;
		modalReference.result.then(
			result => {
				callBack && callBack(result);
			},
			reason => {
				this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
			},
		);
		return modalReference;
	}

	private getDismissReason(reason: any): string {
		if (reason === ModalDismissReasons.ESC) {
			return 'by pressing ESC';
		} else if (reason === ModalDismissReasons.BACKDROP_CLICK) {
			return 'by clicking on a backdrop';
		} else {
			return `with: ${reason}`;
		}
	}
}
