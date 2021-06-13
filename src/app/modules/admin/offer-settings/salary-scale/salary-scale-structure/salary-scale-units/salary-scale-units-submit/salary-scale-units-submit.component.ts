import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
@Component({
	selector: 'hyr-salary-scale-units-submit',
	templateUrl: './salary-scale-units-submit.component.html',
	styleUrls: ['./salary-scale-units-submit.component.scss'],
})
export class SalaryScaleUnitsSubmitComponent implements OnInit {
	@Input() levels: any[] = [];
	@Input() units: any[] = [];
	formGroup: FormGroup = new FormGroup({});
	@Input() selectedUnit: any;

	constructor(public modal: NgbActiveModal) {}

	ngOnInit(): void {}

	submit(): void {
		if (this.formGroup) {
			this.formGroup.markAllAsTouched();
			if (!this.formGroup.invalid) {
				this.modal.close(this.formGroup?.value);
			}
		}
	}
}
