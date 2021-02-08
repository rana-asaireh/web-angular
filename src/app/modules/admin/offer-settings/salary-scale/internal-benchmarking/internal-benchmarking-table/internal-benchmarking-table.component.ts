import { Component, OnInit } from '@angular/core';
import { SalaryScaleService } from '../../service/salary-scale.service';
import { ToastService } from 'src/app/shared/services/toast/toast.service';
import { TOAST_DEFAULT_DELAY } from '../../../../../../shared/constants';
import { Pagination } from 'src/app/shared/models/pagination.model';
import { PAGINATION_INITIALS } from '../../../../../../shared/constants';
import { InternalBenchmarkService } from '../service/internal-benchmark.service';

@Component({
	selector: 'hyr-internal-benchmarking-table',
	templateUrl: './internal-benchmarking-table.component.html',
	styleUrls: ['./internal-benchmarking-table.component.scss'],
})
export class InternalBenchmarkingTableComponent implements OnInit {
	salaryScaleLevels: any[] = [];
	tableRows: any = {};
	pagination: Pagination = PAGINATION_INITIALS;
	filterOptions: { id: number; key: string; value: string }[] = [
		{ id: 1, key: 'unit_name', value: 'settings.salary_scale_levels.unit_name_filter' },
		{ id: 2, key: 'basic', value: 'settings.salary_scale_levels.basic_filter' },
		{ id: 3, key: 'allowances', value: 'settings.salary_scale_levels.allowances_filter' },
		{ id: 4, key: 'gross', value: 'settings.salary_scale_levels.gross_filter' },
	];
	searchQuery: any = {
		value: '',
		filter: '',
	};

	constructor(
		private salaryScaleService: SalaryScaleService,
		private toastService: ToastService,
		private internalBenchmarkService: InternalBenchmarkService,
	) {}

	ngOnInit(): void {
		this.loadSalaryScaleLevels();
		this.loadTableRows();
	}

	setPagination(page: number, collectionSize: number, pageSize: number): void {
		if (this.pagination) {
			this.pagination.page = page;
			this.pagination.collectionSize = collectionSize;
			this.pagination.pageSize = pageSize;
		} else {
			this.pagination = PAGINATION_INITIALS;
		}
	}

	loadSalaryScaleLevels(): void {
		this.salaryScaleService.getSalaryScaleLevels().subscribe(
			(data: any) => {
				this.salaryScaleLevels = data;
				this.salaryScaleLevels.sort((level1: any, level2: any) => {
					if (level1 < level2) {
						return -1;
					} else if (level1 > level2) {
						return 1;
					} else {
						return 0;
					}
				});
			},
			() => {
				this.toastService.show('Failed to load data', {
					classname: 'bg-dark text-danger',
					delay: TOAST_DEFAULT_DELAY,
				});
			},
		);
	}

	loadTableRows(): void {
		this.internalBenchmarkService
			.getAll({ page: this.pagination.page, filter: this.searchQuery.filter, value: this.searchQuery.value })
			.subscribe(
				(data: any) => {
					this.tableRows = data;
					this.setPagination(data.page, data.totalDocs, data.limit);
				},
				() => {
					this.toastService.show('Failed to load data', {
						classname: 'bg-dark text-danger',
						delay: TOAST_DEFAULT_DELAY,
					});
				},
			);
	}

	submitSearch({ query, filter }: any): void {
		this.searchQuery.value = query;
		this.searchQuery.filter = filter;
		this.pagination.page = 1;
		this.loadTableRows();
	}

	changePage(event: any): void {
		this.setPagination(event, this.pagination.collectionSize, this.pagination.pageSize);
		this.loadTableRows();
	}

	deleteRow(row: any): void {
		this.internalBenchmarkService.deleteItem(row._id).subscribe(
			() => {
				this.loadTableRows();
			},
			() => {
				this.toastService.show('Failed to delete', {
					classname: 'bg-dark text-danger',
					delay: TOAST_DEFAULT_DELAY,
				});
			},
		);
	}
}
