import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastService } from '@shared/services/toast/toast.service';
import { SalaryRange, SalaryScaleLevel } from '@shared/models/salary-scale.model';
import { SalaryScaleService } from '../../service/salary-scale.service';
import { SalaryRangeService } from '../salary-range.service';

import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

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
	salaryRange: SalaryRange | null = null;
	title = '';
	modalSchema: ModalWrapper = {};
	currentLang = '';

	constructor(
		private salaryScaleService: SalaryScaleService,
		public activeModal: NgbActiveModal,
		private salaryRangeService: SalaryRangeService,
		private toastService: ToastService,
		private currentUserService: CurrentUserService,
	) {
		this.modal = activeModal;
	}

	ngOnInit(): void {
		this.currentLang = this.currentUserService?.getCurrentLanguage()?.toUpperCase();
		this.getSalaryScaleLevels();
		this.modalSchema = { title: this.title, submitLabel: 'others.ok' };
	}

	onFormSubmitted(): void {
		this.closeModal();
	}

	getSalaryScaleLevels(): void {
		this.salaryScaleService.getSalaryScaleLevels().subscribe(result => {
			this.levels = result.map(level => {
				return {
					...level,
					units: level.units.map(unit => {
						return {
							...unit,
							name: unit?.translations[this.currentLang]?.name || unit.name,
						};
					}),
				};
			});
		});
	}

	closeModal(): void {
		if (this.form) {
			this.form.markAllAsTouched();
			if (!this.form.invalid) {
				const formData = this.form.value;
				this.loading = true;
				const range: SalaryRange = {
					units: this.levels
						.map(level => {
							return formData[this.salaryRangeService.getLevelControlName(level)];
						})
						.filter((unit: string) => unit),
					range_from: formData.salaryFrom,
					range_to: formData.salaryTo,
				};
				if (this.salaryRange) {
					range._id = this.salaryRange._id;
					this.salaryRangeService.update(range).subscribe(
						() => {
							this.loading = false;
							this.toastService.show('settings.offer_settings.salary_scale.range_updated_successfully', {
								classname: 'bg-success text-light',
							});
							this.modal.close();
						},
						_ => {
							this.loading = false;
						},
					);
				} else {
					this.salaryRangeService.createNew(range).subscribe(
						() => {
							this.loading = false;
							this.toastService.show('settings.offer_settings.salary_scale.range_created_successfully', {
								classname: 'bg-success text-light',
							});
							this.modal.close();
						},
						_ => {
							this.loading = false;
						},
					);
				}
			}
		}
	}
}
