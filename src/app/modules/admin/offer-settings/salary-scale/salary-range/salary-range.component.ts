import { Component, OnInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { SalaryRangesList, SalaryRange, SalaryScaleLevel } from '@shared/models/salary-scale.model';
import { TableColumn, TableRow } from '@shared/models/table.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { SalaryScaleService } from '../service/salary-scale.service';
import { SalaryRangeService } from './salary-range.service';
import { SubmitSalaryRangeComponent } from './submit-salary-range/submit-salary-range.component';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { TranslateFieldService } from '@shared/services/translations/translate-field.service';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { PaginationService } from '@shared/components/pagination/pagination.service';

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
	searchQuery: any = {
		name: '',
		rangeFrom: 0,
		rangeTo: 0,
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
		public paginationService: PaginationService,
	) {}

	ngOnInit(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe((settings: any) => {
			this.defaultCurrency = settings?.default_currency;
			this.refreshTranslations();
		});
	}

	refreshTranslations(): void {
		this.translateService.use(this.translateService.currentLang || this.translateService.getDefaultLang());
		this.translateService.reloadLang(this.translateService.currentLang).subscribe(res => {
			// set the translations after reload to trigger onTranslationChange
			this.translateService.setTranslation(this.translateService.currentLang, res);
			this.getSalaryScaleLevels();
		});
	}

	getSalaryScaleLevels(): void {
		this.salaryScaleService.getSalaryScaleLevels().subscribe(result => {
			this.levels = result;
			this.columns = result.map(level => {
				return {
					label: level.name,
				};
			});
			this.columns.push({
				label: this.translateService.instant('settings.internal_benchmarking.range1', {
					currency: this.defaultCurrency,
				}),
			});
			this.columns.push({
				label: this.translateService.instant('settings.internal_benchmarking.action'),
			});
			this.route.queryParamMap.subscribe((params: ParamMap) => {
				// read selected filter or search query from url if exist
				const queryParams = this.route.snapshot.queryParams;
				this.searchQuery = {
					name: queryParams?.query || '',
					rangeFrom: queryParams?.rangeFrom,
					rangeTo: queryParams?.rangeTo,
				};

				this.paginationService.pagination.page = +(params.get('page') || '1');
				this.loadSalaryRanges();
			});
		});
	}

	loadSalaryRanges(): void {
		this.noResultsFound = false;
		this.loading = true;
		this.salaryRangeService
			.getSalaryRanges({
				page: this.paginationService.pagination.page,
				...(this.searchQuery.name && { unit_name: this.searchQuery.name || '' }),
				rangeFrom: this.searchQuery.rangeFrom || '',
				rangeTo: this.searchQuery.rangeTo || '',
			})
			.subscribe(
				(salaryRanges: SalaryRangesList) => {
					this.loading = false;
					this.salaryRangesList = salaryRanges;
					this.rows = this.salaryRangesList.docs.map((salaryRange: SalaryRange) => {
						return this.buildRow(salaryRange);
					});
					this.paginationService.setPagination(salaryRanges.page, salaryRanges.totalDocs, salaryRanges.limit);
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
					this.toastService.show(this.translateService.instant('man_power_plan.deleted_successfully'), {
						classname: 'bg-success text-light',
						delay: TOAST_DEFAULT_DELAY,
					});
					this.rows.splice(index, 1);
					if (
						this.paginationService.pagination.page > 1 &&
						this.paginationService.pagination.collectionSize ===
							this.paginationService.pagination.pageSize * this.paginationService.pagination.page -
								(this.paginationService.pagination.pageSize - 1)
					) {
						this.paginationService.pagination.page = this.paginationService.pagination.page - 1;
					}
					this.loadSalaryRanges();
				});
				modalReference.close();
			},
			() => {
				modalReference.close();
			},
		);
	}

	changePage(event: any): void {
		this.paginationService.changePage(event);
		this.searchQuery.page = this.paginationService.pagination.page;
		this.paginationService.updateURL();
	}
}
