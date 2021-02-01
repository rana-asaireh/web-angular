import { Component, OnInit } from '@angular/core';
import { NgForm } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
	selector: 'hyr-org-unit-submit',
	templateUrl: './org-unit-submit.component.html',
	styleUrls: ['./org-unit-submit.component.scss'],
})
export class OrgUnitSubmitComponent implements OnInit {
	modal: NgbActiveModal;
	form: NgForm | null = null;

	constructor(public activeModal: NgbActiveModal) {
		this.modal = activeModal;
	}

	ngOnInit(): void {}

	formCreated(from: NgForm | null): void {
		this.form = from;
	}
	formSubmitted(): void {}

	onSubmit(): void {
		this.closeModal();
	}
	closeModal(): void {
		if (this.form) {
			this.form.control.markAllAsTouched();
			if (!this.form.invalid) {
				const formData = this.form.value;
				this.modal.close(formData);
			}
		}
	}
}
