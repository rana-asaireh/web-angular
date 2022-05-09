import { Component, Input } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
	selector: 'hyr-move-to-unsuccessful-modal',
	templateUrl: './move-to-unsuccessful-modal.component.html',
	styleUrls: ['./move-to-unsuccessful-modal.component.scss'],
})
export class MoveToUnsuccessfulModalComponent {
	@Input() stage?: string;
	formGroup: FormGroup = new FormGroup({});

	constructor(public modal: NgbActiveModal) {}

	confirmClicked(): void {
		this.formGroup.markAllAsTouched();
		if (this.formGroup.valid) {
			this.modal.close(this.formGroup.value);
		}
	}

	closeClicked(): void {
		this.modal.dismiss();
	}
}
