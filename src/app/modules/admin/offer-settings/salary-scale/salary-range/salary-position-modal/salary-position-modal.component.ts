import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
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
	salaryInputs: DynamicInput[] = [];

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
		this.initializeSalaryInputFields();
		this.initializeModalSchema();
	}

	initializeSalaryInputFields(): void {
		const { name, min, max, average } = this.salaryRange?.salary_position ?? {};
		const currency = this.websiteSettings?.default_currency ?? '';
		this.salaryInputs = [
			{
				key: 'name',
				type: INPUT_BUILDER_TYPES.TEXT_INPUT,
				label: 'settings.offer_settings.position_name',
				answer: [name ?? ''],
			},
			{
				key: 'min',
				type: INPUT_BUILDER_TYPES.TEXT_INPUT,
				label: `${this.translateService.instant('settings.offer_settings.min_salary')} (${currency})`,
				validations: { isFloat: true },
				answer: [min ? min + '' : ''],
			},
			{
				key: 'max',
				type: INPUT_BUILDER_TYPES.TEXT_INPUT,
				label: `${this.translateService.instant('settings.offer_settings.max_salary')} (${currency})`,
				validations: { isFloat: true },
				answer: [max ? max + '' : ''],
			},
			{
				key: 'average',
				type: INPUT_BUILDER_TYPES.TEXT_INPUT,
				label: `${this.translateService.instant('settings.offer_settings.average_salary')} (${currency})`,
				validations: { isFloat: true },
				answer: [average ? average + '' : ''],
			},
		];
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
		if (!this.formGroup.valid) {
			return;
		}
		const formData = this.formGroup.getRawValue();
		const { range_from, range_to, units, _id: salaryRangeId } = this.salaryRange ?? {};
		const { name, min, max, average } = formData;
		const payload: SalaryRangePayLoad = {
			salary_position: {
				_id: salaryRangeId,
				name,
				min: +min,
				max: +max,
				average: +average,
			},
			units: units?.map(({ _id }) => _id) ?? [],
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

		if (salaryRangeId) {
			payload._id = salaryRangeId;
			this.salaryRangeService.update(payload).subscribe(successCallback);
		} else {
			this.salaryRangeService.createNew(payload).subscribe(successCallback);
		}
	}
}
