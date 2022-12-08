import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { apiPaths } from '@shared/api-paths';
import { ToastService } from '@shared/services/toast/toast.service';
import { DropdownValuesPopupService } from '../popups/popup.service';
import { BenefitsService } from './benefits.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ListService } from '../list/list.service';
import { List } from '@shared/models/dropdown-values.model';
import { DictionaryService } from '../../dictionary/services/dictionary.service';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { DROPDOWN_VALUES_SECTION_TYPES, DROPDOWN_VALUES_SECTIONS_ROUTES } from '@shared/constants/inputs';
import { Location } from '@angular/common';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';

@Component({
	selector: 'hyr-benefits',
	templateUrl: './benefits.component.html',
	styleUrls: ['./benefits.component.scss'],
})
export class BenefitsComponent implements OnInit {
	benefitsList: List | null = null;
	searchQuery: any = {
		name: '',
		status: '',
	};
	canCreate = false;
	canUpdate = false;
	canDelete = false;
	type = '';
	iconUrl = '';
	apiPaths = apiPaths;
	languages: any[] = [];
	encodeURIComponent = encodeURIComponent;
	constructor(
		private benefitsService: BenefitsService,
		private route: Router,
		private translate: TranslateService,
		private toastService: ToastService,
		private dropdownValuesPopupService: DropdownValuesPopupService,
		private currentUserService: CurrentUserService,
		private listService: ListService,
		private dictionaryService: DictionaryService,
		private activatedRoute: ActivatedRoute,
		private location: Location,
		public filtersV2Service: FiltersV2Service,
	) {}

	ngOnInit(): void {
		//read selected filter or search query from url if exist
		const queryParams = this.activatedRoute.snapshot.queryParams;
		this.searchQuery.status = queryParams?.filter || 'Active';
		this.searchQuery.name = queryParams?.query;

		this.type = this.route.url.includes(DROPDOWN_VALUES_SECTIONS_ROUTES.JOB_SEEKER)
			? DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER
			: DROPDOWN_VALUES_SECTION_TYPES.JOB_POST;
		this.activatedRoute.paramMap.subscribe((params: ParamMap) => {
			const pageNum = Number(params?.get('page'));
			if (this.filtersV2Service.submitClicked) {
				this.filtersV2Service.pagination.page = 1;
				this.filtersV2Service.changePageInUrl(pageNum, 1);
				this.filtersV2Service.submitClicked = false;
			} else if (pageNum !== this.filtersV2Service.pagination.page && pageNum > 1) {
				this.filtersV2Service.pagination.page = pageNum;
			}
			this.loadBenefits();
		});
		this.initRoles();
		this.dictionaryService.getAllLanguages().subscribe(result => {
			this.languages = result;
		});
	}

	initRoles(): void {
		this.canCreate = this.currentUserService.hasPermission(ADMIN_ROLES.BENEFITS_CREATE);
		this.canUpdate = this.currentUserService.hasPermission(ADMIN_ROLES.BENEFITS_UPDATE);
		this.canDelete = this.currentUserService.hasPermission(ADMIN_ROLES.BENEFITS_DELETE);
	}

	loadBenefits(): void {
		this.listService
			.getList(
				apiPaths.admin.dropdownValues.benefits,
				{
					page: this.filtersV2Service.pagination.page,
					name: this.searchQuery.name,
					status: this.searchQuery.status,
					sort: '_id: asc, createdAt: asc',
				},
				this.type,
			)
			.subscribe(
				(res: List) => {
					this.benefitsList = res;
					this.filtersV2Service.setPagination(res.page, res.totalDocs, res.limit);
				},
				() => {},
				() => {},
			);
	}

	onDelete(item: any): void {
		this.dropdownValuesPopupService
			.openDeleteConfirmation(
				item[this.type + '_enabled'] ? this.translate.instant('Delete') : this.translate.instant('Restore'),
				item[this.type + '_enabled']
					? this.translate.instant('settings.dropdown_values.are_you_sure_you_want_to_delete')
					: this.translate.instant('settings.dropdown_values.are_you_sure_you_want_to_restore'),
			)
			.result.then(
				() => {
					this.benefitsService.deleteBenefit(item._id, this.type, !item[this.type + '_enabled']).subscribe(
						() => {
							this.toastService.show(
								item[this.type + '_enabled']
									? this.translate.instant('settings.dropdown_values.deleted_successfully')
									: this.translate.instant('settings.dropdown_values.restored_successfully'),
								{
									classname: 'bg-success text-light',
									delay: TOAST_DEFAULT_DELAY,
								},
							);
							this.loadBenefits();
						},
						_ => {},
						() => {},
					);
				},
				() => {},
			);
	}

	createNew(): void {
		const translationFields = this.languages?.map((language: any) => {
			return {
				inputName: language.abbreviation,
				inputValue: '',
			};
		});
		this.dropdownValuesPopupService
			.openCreatePopup(this.translate.instant('settings.dropdown_values.add'), [
				{
					inputName: 'translations',
					inputValue: '',
					fields: translationFields,
				},
				{
					inputName: 'icon',
					inputValue: '',
				},
			])
			.result.then(
				(result: any) => {
					result.name = result.translations?.EN || '';
					const translations = {};
					Object.keys(result.translations)?.forEach((key: string) => {
						translations[key] = {
							[DROPDOWN_VALUES_SECTION_TYPES.JOB_POST]: result.translations[key],
							[DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER]: result.translations[key],
						};
					});
					this.benefitsService.createBenefit(result.name, result.icon, this.type, 0, translations).subscribe(
						() => {
							this.toastService.show(
								this.translate.instant('settings.dropdown_values.created_successfully'),
								{
									classname: 'bg-success text-light',
									delay: TOAST_DEFAULT_DELAY,
								},
							);

							this.loadBenefits();
						},
						_ => {},
						() => {},
					);
				},
				() => {},
			);
	}
	onEdit(item: any): void {
		const translationFields = this.languages?.map((language: any) => {
			return {
				inputName: language.abbreviation,
				inputValue: item.translations[language.abbreviation][this.type] || '',
			};
		});
		this.dropdownValuesPopupService
			.openCreatePopup(this.translate.instant('settings.dropdown_values.update'), [
				{
					inputName: 'translations',
					inputValue: '',
					fields: translationFields,
				},
				{
					inputName: 'icon',
					inputValue: item.icon,
				},
			])
			.result.then(
				(result: any) => {
					result.name = result.translations?.EN || '';
					const translations = {};
					Object.keys(result.translations)?.forEach((key: string) => {
						translations[key] = {
							[this.type]: result.translations[key],
						};
					});
					this.benefitsService
						.updateBenefit(item._id, result.name, result.icon, this.type, item.order, translations)
						.subscribe(
							() => {
								this.toastService.show(
									this.translate.instant('settings.dropdown_values.updated_successfully'),
									{
										classname: 'bg-success text-light',
										delay: TOAST_DEFAULT_DELAY,
									},
								);

								this.loadBenefits();
							},
							_ => {},
							() => {},
						);
				},
				() => {},
			);
	}

	submitSearch({ query, filter }: any): void {
		this.location.go(this.route.url);
		this.searchQuery.name = query;
		this.searchQuery.status = filter;
		this.changePage(1);
	}

	changePage(event: any): void {
		this.filtersV2Service.changePage(event);
		this.loadBenefits();
	}
}
