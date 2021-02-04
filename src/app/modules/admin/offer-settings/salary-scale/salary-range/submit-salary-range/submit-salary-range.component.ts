import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { SalaryScaleLevel } from '../../../../../../shared/models/salary-scale.model';
import { SalaryScaleService } from '../../service/salary-scale.service';

@Component({
	selector: 'hyr-submit-salary-range',
	templateUrl: './submit-salary-range.component.html',
	styleUrls: ['./submit-salary-range.component.scss'],
})
export class SubmitSalaryRangeComponent implements OnInit {
	levels: SalaryScaleLevel[] = [];
	loading = false;
	form: FormGroup = new FormGroup({});
	modal: NgbActiveModal;

	constructor(private salaryScaleService: SalaryScaleService, public activeModal: NgbActiveModal) {
		this.modal = activeModal;
	}

	ngOnInit(): void {
		this.salaryScaleService.getSalaryScaleLevels().subscribe(result => {
			// TODO: add units array for testing
			this.levels = result; /* .map(level => {
				level.units = [...result];
				return level;
			}); */
		});
	}

	levelChanged(event: string): void {
		console.log(event);
	}

	onFormSubmitted(): void {
		this.closeModal();
	}

	closeModal(): void {
		if (this.form) {
			this.form.markAllAsTouched();
			if (!this.form.invalid) {
				const formData = this.form.value;
				formData.hiring_managers = formData.hiringManagers || [];
				formData.approvers = formData.approvers || [];
				this.loading = true;
			}
		}
	}
}
