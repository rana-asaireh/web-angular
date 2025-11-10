import { Injectable } from '@angular/core';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { DynamicInput, Validations } from '@shared/models/dynamic-input.model';
import { CreatePopupComponent } from './popup.component';
import { FormInputConfig } from '@shared/components/form-inputs/input-base';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';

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
			config?: FormInputConfig<unknown>['config'];
			validations?: Validations;
		}[],
		extraFields?: DynamicInput[],
		submitLabel?: string,
	): NgbModalRef {
		const modalReference = this.modalService.open(CreatePopupComponent, { centered: true });
		modalReference.componentInstance.inputs = inputs;
		console.log('extraFields', extraFields);
		modalReference.componentInstance.extraFields = extraFields;
		(modalReference.componentInstance.modalSchema as ModalWrapper) = {
			title: header,
			submitLabel,
		};
		return modalReference;
	}

	openDeleteConfirmation(header: string, message: string): NgbModalRef {
		const modalReference = this.modalService.open(ModalComponent, { centered: true });
		modalReference.componentInstance.header = header;
		modalReference.componentInstance.body = message;
		return modalReference;
	}
}
