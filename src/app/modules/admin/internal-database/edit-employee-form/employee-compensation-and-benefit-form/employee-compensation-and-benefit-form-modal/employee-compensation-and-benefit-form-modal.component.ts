import { AfterViewInit, Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { Datepicker } from '@shared/components/form-inputs/components/datepicker/datepicker';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { List } from '@shared/models/dropdown-values.model';
import { CompensationAndBenefitItem } from '@shared/models/internal-database.model';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { CurrenciesService } from '@shared/services/currencies/currencies.service';
import { fromNgbDateToDate, generateDateObject } from '@shared/utilities/dates';

@Component({
	selector: 'hyr-employee-compensation-and-benefit-form-modal',
	templateUrl: './employee-compensation-and-benefit-form-modal.component.html',
	styleUrls: ['./employee-compensation-and-benefit-form-modal.component.scss'],
})
export class EmployeeCompensationAndBenefitFormModalComponent implements OnInit, AfterViewInit {
	@Input() form: FormGroup = new FormGroup({});
	@Input() isEditMode = false;
	@Input() selectedItemForEdit: CompensationAndBenefitItem | undefined;
	@Input() indexOfItemForEdit!: number;
	compensationAndBenefitForm: FormGroup = new FormGroup({});
	public cardsCollapsed = false;
	showFormEmptyMsg = false;
	showStartDateShouldBeLessThanEndDateMsg = false;
	showFillBothDatesMsg = false;
	modalSchema: ModalWrapper = {
		title: 'internal_database.compensation_and_benefit',
		isSubmitButtonShown: false,
		isCloseButtonShown: false,
	};

	benefitCurrency = new Dropdown({
		key: 'currency',
		label: 'internal_database.currency',
		placeholder: 'others.select',
		value: '',
		config: {
			isSearchable: true,
		},
		options: [],
	});
	benefitTimeFrameFrom = new Datepicker({
		key: 'benefit_time_frame_from',
		label: 'internal_database.time_frame',
		placeholder: 'internal_database.from',
		value: '',
		config: {
			defaultEmpty: true,
		},
	});
	benefitTimeFrameTo = new Datepicker({
		key: 'benefit_time_frame_to',
		label: '',
		placeholder: 'internal_database.to',
		value: '',
		config: {
			defaultEmpty: true,
		},
	});

	constructor(
		private inputGeneratorService: InputsGeneratorService,
		private currenciesService: CurrenciesService,
		public modal: NgbActiveModal,
	) {
		this.addControlsToForm();
	}

	ngAfterViewInit(): void {
		if (this.isEditMode && this.selectedItemForEdit) {
			const timeFrameFrom = this.selectedItemForEdit.benefit_time_frame_from;
			const timeFrameTo = this.selectedItemForEdit.benefit_time_frame_to;
			const currencyId = this.selectedItemForEdit.currency?._id;
			this.compensationAndBenefitForm.patchValue({
				...this.selectedItemForEdit,
				...(timeFrameFrom && { benefit_time_frame_from: generateDateObject(timeFrameFrom, true) }),
				...(timeFrameTo && { benefit_time_frame_to: generateDateObject(timeFrameTo, true) }),
				...(currencyId && { currency: currencyId }),
			});
			this.showFormEmptyMsg = false;
			this.showStartDateShouldBeLessThanEndDateMsg = false;
			this.showFillBothDatesMsg = false;
		}
	}

	ngOnInit(): void {}

	addControlsToForm(): void {
		this.compensationAndBenefitForm.addControl(
			this.benefitCurrency.key,
			this.inputGeneratorService.generateFormControl(this.benefitCurrency),
		);
		this.loadCurrencies();
		this.compensationAndBenefitForm.addControl(
			this.benefitTimeFrameFrom.key,
			this.inputGeneratorService.generateFormControl(this.benefitTimeFrameFrom),
		);
		this.compensationAndBenefitForm.addControl(
			this.benefitTimeFrameTo.key,
			this.inputGeneratorService.generateFormControl(this.benefitTimeFrameTo),
		);
		this.form.addControl('compensationAndBenefitForm', this.compensationAndBenefitForm);
	}
	loadCurrencies(): void {
		this.currenciesService.getAllCurrencies().subscribe((currencies: List) => {
			this.benefitCurrency.options?.splice(
				0,
				currencies.docs.length,
				...currencies.docs?.map((item, index: number) => {
					return {
						id: index + 1,
						value: (item as any).abbreviation,
						key: item._id,
					};
				}),
			);
		});
	}

	calculateTotals(): void {
		this.calculateBasePay();
		this.calculateFixedMonthlyCash();
		this.calculateTotalEarnings();
		this.calculateTotalRemuneration();
	}

	calculateBasePay(): void {
		const basePay =
			Number(this.compensationAndBenefitForm.value.basic_salary) +
			Number(this.compensationAndBenefitForm.value.fixed_ot) +
			Number(this.compensationAndBenefitForm.value.monthly_fixed_allowance);
		this.compensationAndBenefitForm.get('base_pay')?.setValue(basePay);
	}

	calculateFixedMonthlyCash(): void {
		const fixedMonthlyCash =
			Number(this.compensationAndBenefitForm.value.base_pay) +
			Number(this.compensationAndBenefitForm.value.site_allowance) +
			Number(this.compensationAndBenefitForm.value.position_allowance) +
			Number(this.compensationAndBenefitForm.value.certification_allowance);
		this.compensationAndBenefitForm.get('fixed_monthly_cash')?.setValue(fixedMonthlyCash);
	}

	calculateTotalEarnings(): void {
		const totalEarnings =
			Number(this.compensationAndBenefitForm.value.fixed_monthly_cash) +
			Number(this.compensationAndBenefitForm.value.incentive);
		this.compensationAndBenefitForm.get('total_earnings')?.setValue(totalEarnings);
	}

	calculateTotalRemuneration(): void {
		const totalRemuneration =
			Number(this.compensationAndBenefitForm.value.total_earnings) +
			Number(this.compensationAndBenefitForm.value.hardship_allowance) +
			Number(this.compensationAndBenefitForm.value.accommodation_live_out_allowance) +
			Number(this.compensationAndBenefitForm.value.signing_bonus);
		this.compensationAndBenefitForm.get('total_remuneration')?.setValue(totalRemuneration);
	}

	resetCompensationAndBenefitForm(): void {
		this.compensationAndBenefitForm.reset();
		this.showFormEmptyMsg = false;
		this.showStartDateShouldBeLessThanEndDateMsg = false;
		this.showFillBothDatesMsg = false;
	}

	isFormEmpty(): boolean {
		const formValue = this.compensationAndBenefitForm.value;
		return Object.values(formValue).every(value => !value);
	}

	timeFrameDatesValid(): boolean {
		const fromValue = this.compensationAndBenefitForm.value.benefit_time_frame_from;
		const toValue = this.compensationAndBenefitForm.value.benefit_time_frame_to;
		if (!fromValue && !toValue) {
			this.showFillBothDatesMsg = false;
			this.showStartDateShouldBeLessThanEndDateMsg = false;
			return true;
		}
		if ((!fromValue && toValue) || (fromValue && !toValue)) {
			this.showFillBothDatesMsg = true;
			this.showStartDateShouldBeLessThanEndDateMsg = false;
			return false;
		}
		this.showFillBothDatesMsg = false;
		const timeFrameFrom = fromNgbDateToDate(fromValue);
		const timeFrameTo = fromNgbDateToDate(toValue);
		this.showStartDateShouldBeLessThanEndDateMsg = timeFrameFrom >= timeFrameTo;
		return !this.showStartDateShouldBeLessThanEndDateMsg;
	}

	onAddItem(): void {
		this.showFormEmptyMsg = this.isFormEmpty();
		if (this.showFormEmptyMsg || !this.compensationAndBenefitForm.valid || !this.timeFrameDatesValid()) {
			return;
		}
		this.modal.close({
			editMode: this.isEditMode,
			data: this.getItemDetails(),
		});
		this.compensationAndBenefitForm.reset();
	}

	onUpdateSelectedItem(): void {
		this.showFormEmptyMsg = this.isFormEmpty();
		if (this.showFormEmptyMsg || !this.compensationAndBenefitForm.valid || !this.timeFrameDatesValid()) {
			return;
		}
		this.modal.close({
			editMode: this.isEditMode,
			indexOfItemForEdit: this.indexOfItemForEdit,
			data: this.getItemDetails(),
		});
		this.selectedItemForEdit = undefined;
		this.resetCompensationAndBenefitForm();
	}

	getItemDetails(): CompensationAndBenefitItem {
		const timeFrameFrom = this.compensationAndBenefitForm.value.benefit_time_frame_from;
		const timeFrameTo = this.compensationAndBenefitForm.value.benefit_time_frame_to;
		const currency = this.benefitCurrency.options?.find(
			option => option.key === this.compensationAndBenefitForm.value.currency,
		);
		const currencyObject = currency
			? {
					abbreviation: currency?.value || '',
					_id: this.compensationAndBenefitForm.value.currency,
			  }
			: undefined;
		return {
			...this.compensationAndBenefitForm.value,
			currency: currencyObject,
			...(timeFrameFrom && { benefit_time_frame_from: fromNgbDateToDate(timeFrameFrom) }),
			...(timeFrameTo && { benefit_time_frame_to: fromNgbDateToDate(timeFrameTo) }),
		};
	}
}
