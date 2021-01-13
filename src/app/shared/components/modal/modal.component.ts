import { Component, Input, OnInit, Type, ViewEncapsulation } from '@angular/core';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
export enum MODAL_TYPES {
	CONFIRMATION,
	SUCCESS,
	ERROR,
}
@Component({
	selector: 'hyr-confirmation-modal',
	templateUrl: './modal.component.html',
	styleUrls: ['./modal.component.scss'],
})
export class ModalComponent implements OnInit {
	@Input() header: string = '';
	@Input() body: string = '';

	@Input() type: MODAL_TYPES = MODAL_TYPES.CONFIRMATION;
	modalTypes = MODAL_TYPES;

	constructor(public modal: NgbActiveModal) {}

	ngOnInit(): void {}
}
