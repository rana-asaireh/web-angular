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
import { TranslateFieldService } from '@shared/services/translations/translate-field.service';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';
import { JOB_POST_GENERAL, MAX_SALARY_RANGE_VALUE } from '@shared/constants/general';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { salaryRangeSchema } from '@v2/search/schemas/salary-range-schema';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { SalaryPositionModalComponent } from './salary-position-modal/salary-position-modal.component';

@Component({
	selector: 'hyr-salary-range',
	templateUrl: './salary-range.component.html',
	styleUrls: ['./salary-range.component.scss'],
})
export class SalaryRangeComponent implements OnInit {
	websiteSettings!: WebsiteSettings;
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
	searchInputValue = '';
	salaryRangeSchema = [...salaryRangeSchema];
	currentLang = '';
	canAddSalaryPosition = false;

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
		public filtersV2Service: FiltersV2Service,
		private currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {
		this.refreshTranslations();
		this.getWebsiteSettings();
		this.getCurrentLang();
	}

	getWebsiteSettings(): void {
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
		const { default_currency, enable_salary_position } = this.websiteSettings;
		this.defaultCurrency = default_currency;
		this.canAddSalaryPosition = enable_salary_position;
	}

	getCurrentLang() {
		this.currentLang = this.currentUserService?.getCurrentLanguage()?.toUpperCase();
	}

	refreshTranslations(): void {
		this.translateService.use(this.translateService.currentLang || this.translateService.getDefaultLang());
		this.translateService.reloadLang(this.translateService.currentLang).subscribe(res => {
			// set the translations after reload to trigger onTranslationChange
			this.translateService.setTranslation(this.translateService.currentLang, res);
			this.getSalaryScaleLevels();
		});

		this.route.queryParamMap.subscribe((params: ParamMap) => {
			this.paginationService.pagination.page = +(params.get('page') || '1');
			this.searchInputValue = params.get(JOB_POST_GENERAL.TERM) || '';
		});
	}

	getSalaryScaleLevels(): void {
		this.salaryScaleService.getSalaryScaleLevels().subscribe(result => {
			this.levels = result.map(level => {
				return {
					...level,
					units: level.units.map(uint => {
						return {
							...uint,
							name: uint?.translations[this.currentLang]?.name || uint.name,
						};
					}),
				};
			});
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
					name: queryParams?.term || '',
					rangeFrom: queryParams?.range_from || 0,
					rangeTo: queryParams?.range_to || MAX_SALARY_RANGE_VALUE,
				};

				this.paginationService.pagination.page = +(params.get('page') || '1');
				this.loadSalaryRanges();
			});
		});
	}

	loadSalaryRanges(): void {
		this.noResultsFound = false;
		this.loading = true;
		const { name, rangeFrom, rangeTo } = this.searchQuery;
		this.salaryRangeService
			.getSalaryRanges({
				page: this.paginationService.pagination.page,
				...(name && { unit_name: name || '' }),
				range_from: rangeFrom,
				range_to: rangeTo,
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
				const salaryRangeUnit = salaryRange.units.find(unit => unit?.level?._id === level._id);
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
		const modalReference = this.modalService.open(SubmitSalaryRangeComponent, { size: 'lg' });
		modalReference.componentInstance.title = this.translateService.instant(
			'settings.dropdown_values.create_new_dropdown_value',
			{
				dropdown_value: this.translateService.instant('settings.offer_settings.salary_range'),
			},
		);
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
		const modal = this.modalService.open(SubmitSalaryRangeComponent, { size: 'lg' });
		modal.componentInstance.title = 'settings.dropdown_values.update';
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

	onDelete({ row }: { row: TableRow; index: number }): void {
		const salaryRange = this.getSalaryRangeFromRow(row);
		const modalReference = this.modalService.open(ModalComponent, { centered: true });
		modalReference.componentInstance.header = this.translateService.instant('settings.dropdown_values.delete');
		modalReference.componentInstance.body = this.translateService.instant(
			'settings.offer_settings.delete_salary_range_message',
		);
		modalReference.result.then(
			() => {
				this.salaryRangeService.delete(salaryRange?._id).subscribe(() => {
					this.toastService.show(this.translateService.instant('man_power_plan.deleted_successfully'), {
						classname: 'bg-success text-light',
					});
					this.loadSalaryRanges();
				});
				modalReference.close();
			},
			() => {
				modalReference.close();
			},
		);
	}

	onAddSalaryPosition({ row }: { row: TableRow; index: number }): void {
		const salaryRange = this.getSalaryRangeFromRow(row);
		const modalReference = this.modalService.open(SalaryPositionModalComponent, { size: 'lg' });
		modalReference.componentInstance.title = this.translateService.instant(
			'settings.offer_settings.add_salary_position',
		);
		modalReference.componentInstance.salaryRange = salaryRange;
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

	changePage(event: any): void {
		this.searchQuery.page = this.paginationService.pagination.page;
		this.paginationService.changePage(event);
	}

	reset(): void {
		if (!this.filtersV2Service.checkIsRouteHasQueryParams()) {
			this.getSalaryScaleLevels();
		}
	}
}
