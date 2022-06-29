import { Component, Input, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { SalaryScaleService } from '../../service/salary-scale.service';
import { ToastService } from 'src/app/shared/services/toast/toast.service';
import { TOAST_DEFAULT_DELAY } from '@shared/constants';
import { Pagination } from 'src/app/shared/models/pagination.model';
import { getPaginationInitials } from '@shared/constants';
import { InternalBenchmarkService } from '../service/internal-benchmark.service';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { SalaryScaleLevel } from '@shared/models/salary-scale.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { ADMIN_ROLES } from '@shared/constants/roles';

@Component({
	selector: 'hyr-internal-benchmarking-table',
	templateUrl: './internal-benchmarking-table.component.html',
	styleUrls: ['./internal-benchmarking-table.component.scss'],
})
export class InternalBenchmarkingTableComponent implements OnInit, OnChanges {
	@Input() reload = false;
	salaryScaleLevels: SalaryScaleLevel[] = [];
	tableRows: any = {};
	pagination: Pagination = getPaginationInitials();
	filterOptions: { id: number; key: string; value: string }[] = [
		{ id: 1, key: 'unit_name', value: 'settings.internal_benchmarking.unit_name_filter' },
		{ id: 2, key: 'basic', value: 'settings.internal_benchmarking.basic_filter' },
		{ id: 3, key: 'allowances', value: 'settings.internal_benchmarking.allowances_filter' },
		{ id: 4, key: 'gross', value: 'settings.internal_benchmarking.gross_filter' },
	];
	searchQuery: any = { value: '', filter: '' };
	noResultsFound = false;
	canDelete = false;
	defaultCurrency = '';

	constructor(
		private salaryScaleService: SalaryScaleService,
		private toastService: ToastService,
		private internalBenchmarkService: InternalBenchmarkService,
		private translate: TranslateService,
		private modalService: NgbModal,
		private currentUserService: CurrentUserService,
		private websiteSettingsService: WebsiteSettingsService,
	) {}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes.reload && this.reload) {
			this.loadTableRows();
		}
	}

	ngOnInit(): void {
		this.canDelete = this.currentUserService.hasPermission(ADMIN_ROLES.INTERNAL_BENCHMARK_DELETE);
		this.loadSalaryScaleLevels();
		this.loadTableRows();
		this.websiteSettingsService.websiteSettingsObservable$.subscribe((settings: any) => {
			this.defaultCurrency = settings.default_currency;
		});
	}

	setPagination(page: number, collectionSize: number, pageSize: number): void {
		if (this.pagination) {
			this.pagination.page = page;
			this.pagination.collectionSize = collectionSize;
			this.pagination.pageSize = pageSize;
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
				this.toastService.show(this.translate.instant('settings.internal_benchmarking.failed_to_load_data'), {
					classname: 'bg-dark text-danger',
					delay: TOAST_DEFAULT_DELAY,
				});
			},
		);
	}

	loadTableRows(): void {
		this.noResultsFound = false;
		this.internalBenchmarkService
			.getAll({ page: this.pagination.page, filter: this.searchQuery.filter, value: this.searchQuery.value })
			.subscribe(
				(data: any) => {
					this.tableRows = data;
					this.setPagination(data.page, data.totalDocs, data.limit);
					if (data.docs.length === 0) {
						this.noResultsFound = true;
					}
				},
				() => {
					this.toastService.show(
						this.translate.instant('settings.internal_benchmarking.failed_to_load_data'),
						{
							classname: 'bg-dark text-danger',
							delay: TOAST_DEFAULT_DELAY,
						},
					);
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
		const modalReference = this.modalService.open(ModalComponent, { ariaLabelledBy: 'modal-basic-title' });
		modalReference.componentInstance.header = this.translate.instant('settings.internal_benchmarking.delete');
		modalReference.componentInstance.body = this.translate.instant(
			'settings.internal_benchmarking.are_you_sure_you_want_to_delete',
		);
		modalReference.result
			.then(() => {
				this.internalBenchmarkService.deleteItem(row._id).subscribe(
					() => {
						this.toastService.show(
							this.translate.instant('settings.internal_benchmarking.deleted_successfully'),
							{
								classname: 'bg-success text-light',
								delay: TOAST_DEFAULT_DELAY,
							},
						);
						this.loadTableRows();
					},
					() => {
						this.toastService.show(
							this.translate.instant('settings.internal_benchmarking.failed_to_delete'),
							{
								classname: 'bg-dark text-danger',
								delay: TOAST_DEFAULT_DELAY,
							},
						);
					},
				);
			})
			.catch(() => {});
	}
}
