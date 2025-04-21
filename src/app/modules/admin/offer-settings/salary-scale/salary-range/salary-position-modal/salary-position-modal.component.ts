import { Component, Input, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { SalaryRange, SalaryRangePayLoad, SalaryScaleLevel } from '@shared/models/salary-scale.model';
import { SalaryRangeService } from '../salary-range.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { TranslateService } from '@ngx-translate/core';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';

@Component({
	selector: 'hyr-salary-position-modal',
	templateUrl: './salary-position-modal.component.html',
	styleUrls: ['./salary-position-modal.component.scss'],
})
export class SalaryPositionModalComponent implements OnInit {
	@Input() salaryRange: SalaryRange | null = null;
	salaryScaleLevels: SalaryScaleLevel[] = [];
	loading = false;
	formGroup = new FormGroup({});
	websiteSettings!: WebsiteSettings;
	modal: NgbActiveModal;
	title = '';
	modalSchema: ModalWrapper = {};
	currentLang = '';
	salaryPositionFieldsWithCurrency: DynamicInput[] = [];

	salaryInputs: DynamicInput[] = [
		{
			key: 'positionName',
			type: INPUT_BUILDER_TYPES.TEXT_INPUT,
			label: 'settings.offer_settings.position_name',
		},
		{
			key: 'minSalary',
			type: INPUT_BUILDER_TYPES.TEXT_INPUT,
			label: 'settings.offer_settings.min_salary',
			validations: { isFloat: true },
		},
		{
			key: 'maxSalary',
			type: INPUT_BUILDER_TYPES.TEXT_INPUT,
			label: 'settings.offer_settings.max_salary',
			validations: { isFloat: true },
		},
		{
			key: 'avgSalary',
			type: INPUT_BUILDER_TYPES.TEXT_INPUT,
			label: 'settings.offer_settings.average_salary',
			validations: { isFloat: true },
		},
	];

	constructor(
		public activeModal: NgbActiveModal,
		private salaryRangeService: SalaryRangeService,
		private toastService: ToastService,
		private currentUserService: CurrentUserService,
		private translateService: TranslateService,
		private websiteSettingsService: WebsiteSettingsService,
	) {
		this.modal = activeModal;
	}

	ngOnInit(): void {
		this.currentLang = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
		this.generateSalaryPositionInputsWithCurrency();
		this.initializeForm();
		this.initializeModalSchema();
	}

	initializeForm(): void {
		this.salaryInputs.forEach(input => {
			this.formGroup.addControl(input.key, new FormControl(''));
		});
		if (this.salaryRange?.salary_position) {
			const { name, min, max, average } = this.salaryRange.salary_position;
			this.formGroup.patchValue({
				positionName: name ?? '',
				minSalary: min,
				maxSalary: max,
				avgSalary: average,
			});
		}

		this.salaryInputs.forEach(input => {
			const value = this.formGroup.get(input.key)?.value;
			input.answer = [value?.toString() || ''];
		});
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

	onSubmit(): void {
		this.formGroup.markAllAsTouched();
		if (this.formGroup.valid) {
			const formData = this.formGroup.getRawValue();
			const { range_from, range_to, units } = this.salaryRange ?? {};
			const { positionName, minSalary, maxSalary, avgSalary } = formData;
			const payload: SalaryRangePayLoad = {
				salary_position: {
					_id: this.salaryRange?._id,
					name: positionName,
					min: minSalary,
					max: maxSalary,
					average: avgSalary,
				},
				units: units?.map(unit => unit._id) ?? [],
				range_from: range_from ?? 0,
				range_to: range_to ?? 0,
			};

			const successCallback = () => {
				this.toastService.showToastMessage({
					message: this.translateService.instant(
						'settings.offer_settings.salary_scale.range_updated_successfully',
					),
				});
				this.modal.close();
				this.loading = false;
			};

			if (this.salaryRange?._id) {
				payload._id = this.salaryRange._id;
				this.salaryRangeService.update(payload).subscribe(successCallback);
			} else {
				this.salaryRangeService.createNew(payload).subscribe(successCallback);
			}
		}
	}

	generateSalaryPositionInputsWithCurrency(): void {
		const currency = this.websiteSettings?.default_currency ?? '';

		this.salaryPositionFieldsWithCurrency = this.salaryInputs.map(input => {
			const isSalaryField = ['minSalary', 'maxSalary', 'avgSalary'].includes(input.key);
			const label = isSalaryField
				? `${this.translateService.instant(input.label)} (${currency})`
				: this.translateService.instant(input.label);

			return {
				...input,
				label,
				answer: input.answer,
			};
		});
	}
}
