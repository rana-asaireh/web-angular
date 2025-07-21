import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { FiltersV2Service } from '@modules/v2/search/services/filters-v2.service';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { FilterStatusOptions } from '@shared/models/dropdown-values.model';
import { CurrencyExchangeService } from './currency-exchange.service';
import { CurrencyExchangeList, CurrencyExchangeSettings } from '@shared/models/currency.model';

@Component({
	selector: 'hyr-currency-exchange-rate',
	templateUrl: './currency-exchange-rate.component.html',
	styleUrls: ['./currency-exchange-rate.component.scss'],
})
export class CurrencyExchangeRateComponent implements OnInit {
	currencyExchangeList!: CurrencyExchangeList;
	query = '';
	selectedFilter = FilterStatusOptions.ACTIVE;

	constructor(
		private activatedRoute: ActivatedRoute,
		public paginationService: PaginationService,
		private filtersV2Service: FiltersV2Service,
		private currencyExchangeService: CurrencyExchangeService,
	) {}

	ngOnInit(): void {
		this.activatedRoute.queryParamMap.subscribe((params: ParamMap) => {
			// read selected filter or search query from url if exist
			const queryParams = this.activatedRoute.snapshot.queryParams;
			this.selectedFilter = queryParams?.filter || FilterStatusOptions.ACTIVE;
			this.query = queryParams?.term || '';

			this.paginationService.pagination.page = +(params.get('page') || '1');
			this.getAllCurrencyExchanges();
		});
	}

	getAllCurrencyExchanges(): void {
		this.currencyExchangeService
			.getAllCurrenciesExchange({
				page: this.paginationService.pagination.page,
				name: this.query,
				status: this.selectedFilter,
			})
			.subscribe(data => {
				this.currencyExchangeList = data;
				this.paginationService.setPagination(data.page || 1, data.totalDocs, data.limit);
			});
	}

	onEditCurrencyExchange({ currencyExchange }: { currencyExchange: CurrencyExchangeSettings }): void {
		this.currencyExchangeService.onEditCurrencyExchange({
			currencyExchange,
			onSubmit: () => {
				this.getAllCurrencyExchanges();
			},
		});
	}

	onCreateCurrencyExchange(): void {
		this.currencyExchangeService.onCreateCurrencyExchange({
			onSubmit: () => {
				this.getAllCurrencyExchanges();
			},
		});
	}

	onDeleteCurrencyExchange({ currencyExchange }: { currencyExchange: CurrencyExchangeSettings }): void {
		this.currencyExchangeService.onDeleteCurrencyExchange({
			currencyExchange,
			onSubmit: () => {
				this.getAllCurrencyExchanges();
			},
		});
	}

	changePage(event: any): void {
		this.paginationService.changePage(event);
	}

	searchSubmitted($event: any): void {
		this.query = $event.query;
		this.selectedFilter = $event.filter;
	}

	reset($event: FormGroup): void {
		$event.reset();
		this.filtersV2Service.resetFilters($event);
	}
}
