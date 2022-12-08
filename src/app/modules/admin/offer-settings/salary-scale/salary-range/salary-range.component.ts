import { Component, OnInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { Pagination } from '@shared/models/pagination.model';
import { SalaryRangesList, SalaryRange, SalaryScaleLevel } from '@shared/models/salary-scale.model';
import { TableColumn, TableRow } from '@shared/models/table.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { SalaryScaleService } from '../service/salary-scale.service';
import { SalaryRangeService } from './salary-range.service';
import { SubmitSalaryRangeComponent } from './submit-salary-range/submit-salary-range.component';
import { getPaginationInitials, TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { TranslateFieldService } from '@shared/services/translations/translate-field.service';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { Location } from '@angular/common';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';
@Component({
	selector: 'hyr-salary-range',
	templateUrl: './salary-range.component.html',
	styleUrls: ['./salary-range.component.scss'],
})
export class SalaryRangeComponent implements OnInit {
	columns: TableColumn[] = [];
	rows: TableRow[] = [];
	salaryRangesList: SalaryRangesList | null = null;
	loading = false;
	levels: SalaryScaleLevel[] = [];
	pagination: Pagination = getPaginationInitials();
	searchQuery: any = {
		name: '',
	};
	noResultsFound = false;
	defaultCurrency = '';

	constructor(
		private salaryScaleService: SalaryScaleService,
		private modalService: NgbModal,
		private translateService: TranslateService,
		private salaryRangeService: SalaryRangeService,
		private toastService: ToastService,
		private websiteSettingsService: WebsiteSettingsService,
		private translateFieldService: TranslateFieldService,
		private route: ActivatedRoute,
		private location: Location,
		private router: Router,
		private filtersV2Service: FiltersV2Service,
	) {}

	ngOnInit(): void {
		//read selected filter or search query from url if exist
		const queryParams = this.route.snapshot.queryParams;
		this.searchQuery.name = queryParams?.query;

		this.websiteSettingsService.websiteSettingsObservable$.subscribe((settings: any) => {
			this.defaultCurrency = settings.default_currency;
		});
		this.salaryScaleService.getSalaryScaleLevels().subscribe(result => {
			this.levels = result;
			this.columns = result.map(level => {
				return {
					label: level.name,
				};
			});
			this.columns.push({
				label: this.translateService.instant('settings.internal_benchmarking.range', {
					currency: this.defaultCurrency,
				}),
			});
			this.columns.push({
				label: this.translateService.instant('settings.internal_benchmarking.action'),
			});
			this.route.paramMap.subscribe((params: ParamMap) => {
				const pageNum = Number(params?.get('page'));
				if (this.filtersV2Service.submitClicked) {
					this.filtersV2Service.pagination.page = 1;
					this.filtersV2Service.changePageInUrl(pageNum, 1);
					this.filtersV2Service.submitClicked = false;
				} else if (pageNum !== this.pagination.page && pageNum > 1) {
					this.pagination.page = pageNum;
				}
				this.loadSalaryRanges();
			});
		});
	}

	loadSalaryRanges(): void {
		this.noResultsFound = false;
		this.loading = true;
		this.salaryRangeService
			.getSalaryRanges({
				page: this.pagination.page,
				name: this.searchQuery.name,
				rangeFrom: this.searchQuery.rangeFrom,
				rangeTo: this.searchQuery.rangeTo,
			})
			.subscribe(
				(salaryRanges: SalaryRangesList) => {
					this.loading = false;
					this.salaryRangesList = salaryRanges;
					this.rows = this.salaryRangesList.docs.map((salaryRange: SalaryRange) => {
						return this.buildRow(salaryRange);
					});
					this.setPagination(salaryRanges.page, salaryRanges.totalDocs, salaryRanges.limit);
					if (salaryRanges.docs.length === 0) {
						this.noResultsFound = true;
					}
				},
				() => {
					this.loading = false;
				},
			);
	}

	buildRow(salaryRange: SalaryRange): TableRow {
		const rowData: TableRow = [
			...this.levels.map(level => {
				const salaryRangeUnit = salaryRange.units.find(unit => unit.level === level._id);
				return {
					value: salaryRangeUnit
						? this.translateFieldService.translateField(salaryRangeUnit as any, 'name')
						: '',
				};
			}),
		];
		rowData.push({
			value: `${salaryRange.range_from} - ${salaryRange.range_to}` || '',
		});
		rowData.push({
			DELETE: true,
			EDIT: true,
		});
		rowData.push({
			value: salaryRange._id,
			HIDDEN: true,
		});
		return rowData;
	}

	openAddRangePopup(): void {
		const modalReference = this.modalService.open(SubmitSalaryRangeComponent, {
			size: 'lg',
		});
		modalReference.componentInstance.title = 'settings.offer_settings.add_salary_range';
		modalReference.result.then(
			() => {
				modalReference.close();
				this.loadSalaryRanges();
			},
			() => {
				modalReference.close();
			},
		);
	}

	onEdit({ row }: { row: TableRow; index: number }): void {
		const modal = this.modalService.open(SubmitSalaryRangeComponent, { size: 'xl' });
		modal.componentInstance.title = 'settings.offer_settings.edit_salary_range';
		const salaryRange = this.getSalaryRangeFromRow(row);
		modal.componentInstance.salaryRange = salaryRange;
		modal.result.then(
			() => {
				this.loadSalaryRanges();
				modal.close();
			},
			() => {
				modal.close();
			},
		);
	}

	getSalaryRangeFromRow(row: TableRow): SalaryRange | undefined {
		return this.salaryRangesList?.docs.find((range: SalaryRange) => {
			return range._id === row.find(cell => cell.value === range._id)?.value;
		});
	}
	onDelete({ row, index }: { row: TableRow; index: number }): void {
		const salaryRange = this.getSalaryRangeFromRow(row);
		const modalReference = this.modalService.open(ModalComponent);
		modalReference.componentInstance.header = this.translateService.instant(
			'settings.offer_settings.delete_salary_range',
		);
		modalReference.componentInstance.body = this.translateService.instant(
			'settings.offer_settings.delete_salary_range_message',
		);
		modalReference.result.then(
			() => {
				this.salaryRangeService.delete(salaryRange?._id).subscribe(() => {
					this.toastService.show('Deleted Successfully', {
						classname: 'bg-success text-light',
						delay: TOAST_DEFAULT_DELAY,
					});
					this.rows.splice(index, 1);
				});
				modalReference.close();
			},
			() => {
				modalReference.close();
			},
		);
	}

	changePage(event: any): void {
		this.setPagination(event, this.pagination.collectionSize, this.pagination.pageSize);
		this.loadSalaryRanges();
	}

	setPagination(page: number, collectionSize: number, pageSize: number): void {
		if (this.pagination) {
			this.pagination.page = page;
			this.pagination.collectionSize = collectionSize;
			this.pagination.pageSize = pageSize;
		}
	}

	submitSearch({ query, rangeFrom, rangeTo }: any): void {
		this.location.go(this.router.url);
		this.searchQuery.name = query;
		this.searchQuery.rangeFrom = rangeFrom;
		this.searchQuery.rangeTo = rangeTo;
		this.pagination.page = 1;
		this.loadSalaryRanges();
	}
}
