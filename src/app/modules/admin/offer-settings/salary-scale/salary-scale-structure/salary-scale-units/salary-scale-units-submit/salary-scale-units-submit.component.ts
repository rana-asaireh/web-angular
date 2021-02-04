import { Component, Input, OnInit } from '@angular/core';
import { NgForm } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ScaleUnit, ScaleLevel } from 'src/app/shared/models/salary-scale';

@Component({
	selector: 'hyr-salary-scale-units-submit',
	templateUrl: './salary-scale-units-submit.component.html',
	styleUrls: ['./salary-scale-units-submit.component.scss'],
})
export class SalaryScaleUnitsSubmitComponent implements OnInit {
	@Input() levels: ScaleLevel[] | undefined;
	@Input() units: ScaleUnit[] | undefined;
	form: NgForm | null = null;

	constructor(public modal: NgbActiveModal) {}

	ngOnInit(): void {}

	formCreated(from: NgForm | null): void {
		this.form = from;
	}

	submit(): void {
		this.form?.control.markAllAsTouched();
		if (!this.form?.invalid) {
			const formData = this.form?.value;
			this.modal.close(formData);
		}
	}
}
