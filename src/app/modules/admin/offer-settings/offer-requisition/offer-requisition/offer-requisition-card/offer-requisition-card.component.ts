import { Component, EventEmitter, Input, Output } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { FormGroup } from '@angular/forms';

@Component({
	selector: 'hyr-offer-requisition-card',
	templateUrl: './offer-requisition-card.component.html',
	styleUrls: ['./offer-requisition-card.component.scss'],
})
export class offerRequisitionCardComponent {
	constructor(public modal: NgbActiveModal) {}
	@Input() formGroup!: FormGroup;
	@Input() input!: InputBase<any>;
	@Input() label!: string;
	@Input() icon!: string;
	@Output() itemClicked = new EventEmitter<any>();
	@Output() checkboxUpdated = new EventEmitter<any>();
}
