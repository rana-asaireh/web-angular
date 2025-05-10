import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Params } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { apiPaths } from '@shared/api-paths';
import { MODAL_TYPES, ModalComponent } from '@shared/components/modal/modal.component';
import { DROPDOWN_VALUES, INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { CurrencyExchangeList, CurrencyExchangeSettings } from '@shared/models/currency.model';
import { getFieldTranslationPipe } from '@shared/pipes/get-field-translation.pipe';
import { ToastService } from '@shared/services/toast/toast.service';
import { map, Observable } from 'rxjs';

@Injectable({
	providedIn: 'root',
})
export class CurrencyExchangeService {
	constructor(
		private http: HttpClient,
		private modalService: NgbModal,
		private translateService: TranslateService,
		private toastService: ToastService,
		private getFieldTranslationsPipe: getFieldTranslationPipe,
	) {}

	getAllCurrenciesExchange(params: Params): Observable<CurrencyExchangeList> {
		return this.http
			.get<CurrencyExchangeList>(apiPaths.currencyExchange.getAll, { params })
			.pipe(
				map(data => {
					data.docs?.forEach((currencyExchange: CurrencyExchangeSettings) => {
						currencyExchange.name = this.getFieldTranslationsPipe.transform(currencyExchange);
					});
					return data;
				}),
			);
	}

	getCurrenciesExchangeById({ id }: { id: string }): Observable<CurrencyExchangeSettings> {
		return this.http.get<CurrencyExchangeSettings>(apiPaths.currencyExchange.getOne.replace('{id}', id));
	}

	createExchangeCurrency({
		formValues,
	}: {
		formValues: Partial<CurrencyExchangeSettings>;
	}): Observable<CurrencyExchangeSettings> {
		return this.http.post<CurrencyExchangeSettings>(apiPaths.currencyExchange.create, formValues);
	}

	updateExchangeCurrency({
		id,
		formValues,
	}: {
		id: string;
		formValues: Partial<CurrencyExchangeSettings>;
	}): Observable<CurrencyExchangeSettings> {
		return this.http.put<CurrencyExchangeSettings>(
			apiPaths.currencyExchange.update.replace('{id}', id),
			formValues,
		);
	}

	deleteCurrency({ _id, deleted }: CurrencyExchangeSettings): Observable<void> {
		return this.http.delete<void>(apiPaths.currencyExchange.delete.replace('{id}', _id), {
			params: { _restore: deleted },
		});
	}

	onEditCurrencyExchange({ currencyExchange }: { currencyExchange: CurrencyExchangeSettings }): void {
		this.OpenCurrencyExchangeModal({
			currencyExchange,
			isEdit: true,
			onSubmit: formValues => {
				this.updateExchangeCurrency({ id: currencyExchange._id, formValues }).subscribe({});
			},
		});
	}
	onCreateCurrencyExchange(): void {
		this.OpenCurrencyExchangeModal({
			onSubmit: formValues => {
				this.createExchangeCurrency({ formValues }).subscribe({});
			},
		});
	}

	OpenCurrencyExchangeModal({
		currencyExchange,
		isEdit,
		onSubmit,
	}: {
		currencyExchange?: CurrencyExchangeSettings;
		isEdit?: boolean;
		onSubmit: (formValue: any) => void;
	}): void {
		const { from_currency, to_currency, exchange_rate } = currencyExchange || {};
		const modalReference = this.modalService.open(ModalComponent);
		modalReference.componentInstance.header = isEdit
			? 'technical_settings.currency_exchange.edit_currency'
			: 'technical_settings.currency_exchange.add_currency';
		modalReference.componentInstance.inputs = [
			{
				key: 'from_currency',
				type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
				dropdown_values_key: DROPDOWN_VALUES.CURRENCIES,
				label: 'technical_settings.currency_exchange.from_currency',
				answer: from_currency ? [from_currency] : [],
				validations: { exists: true },
			},
			{
				key: 'to_currency',
				type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
				dropdown_values_key: DROPDOWN_VALUES.CURRENCIES,
				label: 'technical_settings.currency_exchange.to_currency',
				answer: to_currency ? [to_currency] : [],
				validations: { exists: true },
			},
			{
				key: 'exchange_rate',
				type: INPUT_BUILDER_TYPES.TEXT_INPUT,
				label: 'technical_settings.currency_exchange.to_currency',
				answer: exchange_rate ? [exchange_rate] : [],
				validations: { isFloat: true, exists: true },
			},
		];
		modalReference.componentInstance.type = MODAL_TYPES.FORM;
		modalReference.componentInstance.formSubmitted.subscribe((formValue: any) => {
			onSubmit(formValue);
		});
	}

	onDeleteCurrencyExchange({ currencyExchange }: { currencyExchange: CurrencyExchangeSettings }): void {
		const { name, deleted } = currencyExchange;
		const modalReference = this.modalService.open(ModalComponent);
		modalReference.componentInstance.header = deleted
			? 'technical_settings.currency_exchange.restore_currency'
			: 'technical_settings.currency_exchange.delete_currency';
		modalReference.componentInstance.body = this.translateService.instant(
			deleted
				? 'technical_settings.currency_exchange.restore_currency_body'
				: 'technical_settings.currency_exchange.delete_currency_body',
			{ name },
		);
		modalReference.result.then(() => {
			this.deleteCurrency(currencyExchange).subscribe(() => {
				this.toastService.showToastMessage({ message: this.translateService.instant('') });
			});
		});
	}
}
