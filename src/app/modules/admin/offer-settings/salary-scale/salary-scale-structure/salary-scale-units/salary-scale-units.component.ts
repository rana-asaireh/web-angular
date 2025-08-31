import { Component, OnInit } from '@angular/core';
import { SalaryScaleService } from '../../service/salary-scale.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { TranslateService } from '@ngx-translate/core';
import { SalaryScaleUnitsSubmitComponent } from './salary-scale-units-submit/salary-scale-units-submit.component';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { SalaryScaleUnit, SalaryScaleUnitsModel } from '@shared/models/salary-scale-units.model';
import { FormGroup } from '@angular/forms';
import { FilterStatusOptions } from '@shared/models/user.model';
import { Language } from '@shared/models/language';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';
import { isNotNullable } from '@shared/utilities/object';
import { SalaryScaleLevel } from '@shared/models/salary-scale.model';

@Component({
	selector: 'hyr-salary-scale-units',
	templateUrl: './salary-scale-units.component.html',
	styleUrls: ['./salary-scale-units.component.scss'],
})
export class SalaryScaleUnitsComponent implements OnInit {
	levels: SalaryScaleLevel[] | undefined;
	units!: SalaryScaleUnitsModel;
	selectedLevelId = '';
	selectedLevelIndex = 0;
	selectedFilter = FilterStatusOptions.ACTIVE;
	query = '';
	canCreate = false;
	canEdit = false;
	canDelete = false;
	form: FormGroup = new FormGroup({});
	availableLanguages: Language[] = [];
	stepperSalaryScaleLevelsData: { levelName: string }[] = [];

	constructor(
		private salaryScaleService: SalaryScaleService,
		private toastService: ToastService,
		private modalService: NgbModal,
		private translate: TranslateService,
		private currentUserService: CurrentUserService,
		private route: ActivatedRoute,
		public paginationService: PaginationService,
		private filtersV2Service: FiltersV2Service,
	) {}

	ngOnInit(): void {
		this.getAvailableSystemLanguages();
		this.route.queryParamMap.subscribe((params: ParamMap) => {
			// read selected filter or search query from url if exist
			const queryParams = this.route.snapshot.queryParams;
			this.selectedFilter = queryParams?.filter || FilterStatusOptions.ACTIVE;
			this.query = queryParams?.term || '';
			this.selectedLevelId = queryParams?.levelId || '';

			const page = +(params.get('page') || '1');
			this.loadScaleLevels(page);
		});
		this.initRoles();
	}

	initRoles(): void {
		this.canCreate = this.currentUserService.hasPermission(ADMIN_ROLES.SALARY_SCALE_UNITS_CREATE);
		this.canEdit = this.currentUserService.hasPermission(ADMIN_ROLES.SALARY_SCALE_UNITS_UPDATE);
		this.canDelete = this.currentUserService.hasPermission(ADMIN_ROLES.SALARY_SCALE_UNITS_DELETE);
	}

	loadScaleLevels(page: number): void {
		this.salaryScaleService.getSalaryScaleLevels().subscribe(levels => {
			this.stepperSalaryScaleLevelsData = levels.map(({ name }) => ({ levelName: name }));
			this.levels = levels;
			if (levels.length) {
				if (isNotNullable(this.selectedLevelId)) {
					const selectedLevel = levels.find(level => level?._id === this.selectedLevelId);
					this.selectedLevelIndex = selectedLevel && selectedLevel?.order ? selectedLevel?.order - 1 : 0;
				}
				this.selectedLevelId = this.selectedLevelId || levels[0]._id;
				this.getSalaryScaleUnitsByLevel(page);
			}
		});
	}

	searchSubmitted(): void {
		this.resetOrgStructureLevels();
	}

	resetOrgStructureLevels(): void {
		if (this.levels?.length) {
			this.selectedLevelIndex = 0;
			this.selectedLevelId = this.levels?.[0]?._id;
		}
	}

	getSalaryScaleUnitsByLevel(page: number): void {
		this.salaryScaleService
			.getSalaryScaleUnitsByLevel(this.selectedLevelId, page, this.selectedFilter, this.query)
			.subscribe(
				(data: SalaryScaleUnitsModel) => {
					this.paginationService.setPagination(page || 1, data.totalDocs, data.limit);
					this.units = data;
				},
				() => {},
			);
	}

	onDelete(unit: SalaryScaleUnit): void {
		const modalReference = this.modalService.open(ModalComponent, {
			ariaLabelledBy: 'modal-basic-title',
			centered: true,
		});
		modalReference.componentInstance.header = this.translate.instant(
			unit.deleted ? 'settings.dropdown_values.restore' : 'settings.dropdown_values.delete',
		);
		modalReference.componentInstance.body = this.translate.instant(
			unit.deleted
				? 'settings.offer_settings.are_you_sure_want_to_restore_this_unit'
				: 'settings.offer_settings.delete_unit_confirmation_body',
		);
		modalReference.result.then(
			() => {
				this.salaryScaleService.deleteSalaryScaleUnits(unit).subscribe(() => {
					this.toastService.show(
						this.translate.instant(
							unit.deleted
								? 'settings.offer_settings.unit_restored_successfully'
								: 'settings.offer_settings.deleted_successfully',
						),
						{
							classname: 'bg-success text-light',
						},
					);
					this.getSalaryScaleUnitsByLevel(this.paginationService.pagination.page);
				});
			},
			() => {},
		);
	}
	openCreateModal(): void {
		const createModal = this.modalService.open(SalaryScaleUnitsSubmitComponent, {
			centered: true,
		});
		createModal.componentInstance.levels = this.levels;
		createModal.componentInstance.units = this.units;
		createModal.componentInstance.availableLanguages = this.availableLanguages;
		createModal.result.then(
			(result: any) => {
				if (result) {
					this.salaryScaleService.createSalaryScaleUnits(result).subscribe(() => {
						this.toastService.show(this.translate.instant('settings.offer_settings.unit.created'), {
							classname: 'bg-success text-light',
						});
						this.getSalaryScaleUnitsByLevel(this.paginationService.pagination.page);
					});
				}
			},
			() => {},
		);
	}

	openUpdateModal(unit: any): void {
		const updateModal = this.modalService.open(SalaryScaleUnitsSubmitComponent, {
			ariaLabelledBy: 'modal-basic-title',
			centered: true,
		});
		updateModal.componentInstance.levels = this.levels;
		updateModal.componentInstance.units = this.units;
		updateModal.componentInstance.selectedUnit = unit;
		updateModal.componentInstance.availableLanguages = this.availableLanguages;
		updateModal.result.then(
			(result: any) => {
				if (result) {
					this.salaryScaleService.updateSalaryScaleUnits(unit._id, result).subscribe(() => {
						this.toastService.show(this.translate.instant('settings.offer_settings.unit.updated'), {
							classname: 'bg-success text-light',
						});
						this.getSalaryScaleUnitsByLevel(this.paginationService.pagination.page);
					});
				}
			},
			() => {},
		);
	}

	salaryLevelSelected({ index }: { index: number }): void {
		if (index) {
			this.selectedLevelIndex = index;
		}
		this.selectedLevelId = this.levels?.[index]?._id || '';
		this.filtersV2Service.addSearchBarValuesToUrl([
			{ key: 'levelId', value: this.selectedLevelId },
			{ key: 'term', value: this.query },
		]);
	}

	changePage(event: any): void {
		if (event > 0) {
			this.paginationService.changePage(event);
		}
	}

	getAvailableSystemLanguages(): Language[] | void {
		this.currentUserService.getAvailableLanguages().subscribe((data: Language[]) => {
			this.availableLanguages = data;
		});
	}
}
