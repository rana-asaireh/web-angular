import { Component, Input, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { SalaryRange, SalaryRangePayLoad, SalaryScaleLevel } from '@shared/models/salary-scale.model';
import { SalaryScaleService } from '../../service/salary-scale.service';
import { SalaryRangeService } from '../salary-range.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { ApplicationDetailService } from '@modules/admin/talent-acquisition/application-page/application-detail.service';
import { TranslateService } from '@ngx-translate/core';

@Component({
	selector: 'hyr-salary-position-modal',
	templateUrl: './salary-position-modal.component.html',
	styleUrls: ['./salary-position-modal.component.scss'],
})
export class SalaryPositionModalComponent implements OnInit {
	salaryScaleLevels: SalaryScaleLevel[] = [];
	loading = false;
	formGroup = new FormGroup({});
	modal: NgbActiveModal;
	@Input() salaryRange: SalaryRange | null = null;
	title = '';
	modalSchema: ModalWrapper = {};
	currentLang = '';

	positionName: DynamicInput = {
		key: 'positionName',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		label: 'settings.offer_settings.position_name',
	};
	minSalary: DynamicInput = {
		key: 'minSalary',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		label: 'settings.offer_settings.min_salary',
	};
	maxSalary: DynamicInput = {
		key: 'maxSalary',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		label: 'settings.offer_settings.max_salary',
	};
	avgSalary: DynamicInput = {
		key: 'avgSalary',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		label: 'settings.offer_settings.average_salary',
	};

	constructor(
		private salaryScaleService: SalaryScaleService,
		public activeModal: NgbActiveModal,
		private salaryRangeService: SalaryRangeService,
		private toastService: ToastService,
		private currentUserService: CurrentUserService,
		private applicationDetailService: ApplicationDetailService,
		private translateService: TranslateService,
	) {
		this.modal = activeModal;
	}

	ngOnInit(): void {
		this.currentLang = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.getSalaryScaleLevels();
		this.initializeModalSchema();
		this.initializeForm();
		this.getSalaryScaleUnits();
	}

	initializeModalSchema(): void {
		this.modalSchema = {
			title: this.salaryRange
				? 'settings.offer_settings.edit_salary_position'
				: 'settings.offer_settings.add_salary_position',
			submitLabel: 'others.ok',
			withPadding: false,
			scrollable: false,
		};
	}

	initializeForm(): void {
		if (this.salaryRange) {
			const { position_name, range_from, range_to, avgSalary } = this.salaryRange;
			this.positionName.answer = [position_name || ''];
			this.minSalary.answer = [range_from.toString()];
			this.maxSalary.answer = [range_to.toString()];
			this.avgSalary.answer = [avgSalary !== undefined ? avgSalary.toString() : ''];
		}

		this.formGroup.addControl('positionName', new FormControl(this.positionName.answer?.[0] || '', []));
		this.formGroup.addControl('minSalary', new FormControl(this.minSalary.answer?.[0] || '', []));
		this.formGroup.addControl('maxSalary', new FormControl(this.maxSalary.answer?.[0] || '', []));
		this.formGroup.addControl('avgSalary', new FormControl(this.avgSalary.answer?.[0] || '', []));
	}

	getSalaryScaleUnits(): void {
		this.applicationDetailService.getSalaryScaleUnits().subscribe((scalesLevelsList: SalaryScaleLevel[]) => {
			this.salaryScaleLevels = scalesLevelsList;
		});
	}

	onSubmit(): void {
		this.formGroup.markAllAsTouched();
		if (this.formGroup.valid) {
			const formData = this.formGroup.getRawValue();
			const { range_from, range_to, units } = this.salaryRange ?? {};
			const payload: SalaryRangePayLoad = {
				salary_position: {
					name: formData.positionName,
					min: Number(formData.minSalary),
					max: Number(formData.maxSalary),
					average: Number(formData.avgSalary),
				},
				units: units?.map(unit => unit._id) ?? [],
				range_from: range_from ?? 0,
				range_to: range_to ?? 0,
			};

			if (this.salaryRange) {
				payload._id = this.salaryRange._id;
				this.loading = true;
				this.salaryRangeService.update(payload).subscribe(() => {
					this.toastService.showToastMessage({
						message: this.translateService.instant(
							'settings.offer_settings.salary_scale.range_updated_successfully',
						),
					});

					this.modal.close();
					this.loading = false;
				});
			} else {
				this.loading = true;
				this.salaryRangeService.createNew(payload).subscribe(() => {
					this.toastService.showToastMessage({
						message: this.translateService.instant(
							'settings.offer_settings.salary_scale.range_updated_successfully',
						),
					});
					this.modal.close();
					this.loading = false;
				});
			}
		}
	}

	getSalaryScaleLevels(): void {
		this.salaryScaleService.getSalaryScaleLevels().subscribe(result => {
			this.salaryScaleLevels = result.map(level => {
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
}
