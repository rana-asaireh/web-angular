import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { Datepicker } from '@shared/components/form-inputs/components/datepicker/datepicker';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { List } from '@shared/models/dropdown-values.model';
import { CompensationAndBenefitItem } from '@shared/models/internal-database.model';
import { CurrenciesService } from '@shared/services/currencies/currencies.service';
import { fromNgbDateToDate, generateDateObject } from '@shared/utilities/dates';

@Component({
	selector: 'hyr-employee-compensation-and-benefit-form',
	templateUrl: './employee-compensation-and-benefit-form.component.html',
	styleUrls: ['./employee-compensation-and-benefit-form.component.scss'],
})
export class EmployeeCompensationAndBenefitFormComponent implements OnInit {
	@Input() form: FormGroup = new FormGroup({});
	@Input() isEditMode = false;
	@Input() compensationAndBenefitItems: CompensationAndBenefitItem[] = [];
	compensationAndBenefitForm: FormGroup = new FormGroup({});
	compensationAndBenefitItemToEdit: any;
	public cardsCollapsed = false;
	showFormEmptyMsg = false;
	showStartDateShouldBeLessThanEndDateMsg = false;
	showFillBothDatesMsg = false;

	benefitCurrency = new Dropdown({
		key: 'currency',
		label: 'internal_database.currency',
		placeholder: 'internal_database.currency',
		value: '',
		config: {
			hideTopLabel: true,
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
		private modalService: NgbModal,
		private translateService: TranslateService,
		private currenciesService: CurrenciesService,
	) {}

	ngOnInit(): void {
		if (this.isEditMode) {
			this.addControlsToForm();
		}
	}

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

	addMore(): void {
		this.showFormEmptyMsg = this.isFormEmpty();
		if (this.showFormEmptyMsg || !this.compensationAndBenefitForm.valid || !this.timeFrameDatesValid()) {
			return;
		}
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
		this.compensationAndBenefitItems.push({
			...this.compensationAndBenefitForm.value,
			currency: currencyObject,
			...(timeFrameFrom && { benefit_time_frame_from: fromNgbDateToDate(timeFrameFrom) }),
			...(timeFrameTo && { benefit_time_frame_to: fromNgbDateToDate(timeFrameTo) }),
		});
		this.compensationAndBenefitForm.reset();
	}

	isFormEmpty(): boolean {
		const formValue = this.compensationAndBenefitForm.value;
		return !!Object.values(formValue).reduce((total, value) => total && !value, true);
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

	onEdit(index: number): void {
		this.compensationAndBenefitItemToEdit = this.compensationAndBenefitItems[index];
		const timeFrameFrom = this.compensationAndBenefitItemToEdit.benefit_time_frame_from;
		const timeFrameTo = this.compensationAndBenefitItemToEdit.benefit_time_frame_to;
		const currencyId = this.compensationAndBenefitItemToEdit.currency?._id;
		this.compensationAndBenefitForm.patchValue({
			...this.compensationAndBenefitItemToEdit,
			...(timeFrameFrom && { benefit_time_frame_from: generateDateObject(timeFrameFrom, true) }),
			...(timeFrameTo && { benefit_time_frame_to: generateDateObject(timeFrameTo, true) }),
			...(currencyId && { currency: currencyId }),
		});
		this.showFormEmptyMsg = false;
		this.showStartDateShouldBeLessThanEndDateMsg = false;
		this.showFillBothDatesMsg = false;
	}

	onDelete(index: number): void {
		const modal = this.modalService.open(ModalComponent);
		modal.componentInstance.body = this.translateService.instant('internal_database.remove_item_confirmation');
		modal.result.then(
			() => {
				if (this.compensationAndBenefitItemToEdit === this.compensationAndBenefitItems[index]) {
					this.compensationAndBenefitItemToEdit = undefined;
					this.resetCompensationAndBenefitForm();
				}
				this.compensationAndBenefitItems.splice(index, 1);
			},
			() => {},
		);
	}

	updateItem(): void {
		this.showFormEmptyMsg = this.isFormEmpty();
		if (this.showFormEmptyMsg || !this.compensationAndBenefitForm.valid || !this.timeFrameDatesValid()) {
			return;
		}
		if (this.compensationAndBenefitItemToEdit) {
			const formValue = this.compensationAndBenefitForm.value;
			const timeFrameFrom = formValue.benefit_time_frame_from;
			const timeFrameTo = formValue.benefit_time_frame_to;

			this.compensationAndBenefitItemToEdit.accommodation_live_out_allowance =
				formValue.accommodation_live_out_allowance;
			this.compensationAndBenefitItemToEdit.base_pay = formValue.base_pay;
			this.compensationAndBenefitItemToEdit.basic_salary = formValue.basic_salary;

			this.compensationAndBenefitItemToEdit.benefit_time_frame_from = timeFrameFrom
				? fromNgbDateToDate(timeFrameFrom)
				: null;
			this.compensationAndBenefitItemToEdit.benefit_time_frame_to = timeFrameTo
				? fromNgbDateToDate(timeFrameTo)
				: null;

			this.compensationAndBenefitItemToEdit.certification_allowance = formValue.certification_allowance;
			this.compensationAndBenefitItemToEdit.fixed_monthly_cash = formValue.fixed_monthly_cash;
			this.compensationAndBenefitItemToEdit.fixed_ot = formValue.fixed_ot;
			this.compensationAndBenefitItemToEdit.hardship_allowance = formValue.hardship_allowance;

			this.compensationAndBenefitItemToEdit.incentive = formValue.incentive;
			this.compensationAndBenefitItemToEdit.monthly_fixed_allowance = formValue.monthly_fixed_allowance;
			this.compensationAndBenefitItemToEdit.others = formValue.others;

			this.compensationAndBenefitItemToEdit.position_allowance = formValue.position_allowance;
			this.compensationAndBenefitItemToEdit.signing_bonus = formValue.signing_bonus;
			this.compensationAndBenefitItemToEdit.site_allowance = formValue.site_allowance;

			this.compensationAndBenefitItemToEdit.total_earnings = formValue.total_earnings;
			this.compensationAndBenefitItemToEdit.total_remuneration = formValue.total_remuneration;

			const currency = this.benefitCurrency.options?.find(option => option.key === formValue.currency);
			this.compensationAndBenefitItemToEdit.currency = currency
				? {
						abbreviation: currency?.value || '',
						_id: formValue.currency,
				  }
				: undefined;

			this.compensationAndBenefitItemToEdit = undefined;
			this.resetCompensationAndBenefitForm();
		}
	}
}
