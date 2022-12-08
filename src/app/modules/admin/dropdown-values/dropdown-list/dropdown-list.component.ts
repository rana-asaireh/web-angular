import { Component, Input, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { DropdownItem, DropdownItems } from '@shared/models/dropdown-list-item.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { DictionaryService } from '../../dictionary/services/dictionary.service';
import { DropdownValuesPopupService } from '../popups/popup.service';
import { DropdownListService } from './dropdown-list.service';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { ALL_OPTIONS_ID, TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';
import { Location } from '@angular/common';

@Component({
	selector: 'hyr-dropdown-list',
	templateUrl: './dropdown-list.component.html',
	styleUrls: ['./dropdown-list.component.scss'],
})
export class DropdownListComponent implements OnInit {
	@Input() dropdownType = '';
	@Input() title = '';

	list!: DropdownItems;
	searchQuery: any = {
		name: '',
		status: 'Active',
	};
	canCreate = false;
	canUpdate = false;
	canDelete = false;
	languages: any[] = [];
	ALL_OPTIONS_ID = ALL_OPTIONS_ID;

	constructor(
		private dropdownListService: DropdownListService,
		private dropdownValuesPopupService: DropdownValuesPopupService,
		public translateService: TranslateService,
		private toastService: ToastService,
		private dictionaryService: DictionaryService,
		private currentUserService: CurrentUserService,
		private activatedRoute: ActivatedRoute,
		private router: Router,
		private location: Location,
		public filtersV2Service: FiltersV2Service,
	) {}

	ngOnInit(): void {
		//read selected filter or search query from url if exist
		const queryParams = this.activatedRoute.snapshot.queryParams;
		this.searchQuery.status = queryParams?.filter || 'Active';
		this.searchQuery.name = queryParams?.query;

		this.initRoles();
		this.activatedRoute.paramMap.subscribe((params: ParamMap) => {
			const pageNum = Number(params?.get('page'));
			if (this.filtersV2Service.submitClicked) {
				this.filtersV2Service.pagination.page = 1;
				this.filtersV2Service.changePageInUrl(pageNum, 1);
				this.filtersV2Service.submitClicked = false;
			} else if (pageNum !== this.filtersV2Service.pagination.page) {
				this.filtersV2Service.pagination.page = pageNum;
			}
			this.loadItems(this.filtersV2Service.pagination.page || 1);
		});
		this.dictionaryService.getAllLanguages().subscribe(result => {
			this.languages = result;
		});
	}

	initRoles(): void {
		this.canCreate = this.currentUserService.hasPermission(ADMIN_ROLES.DROPDOWN_CREATE);
		this.canUpdate = this.currentUserService.hasPermission(ADMIN_ROLES.DROPDOWN_UPDATE);
		this.canDelete = this.currentUserService.hasPermission(ADMIN_ROLES.DROPDOWN_DELETE);
	}

	loadItems(page = 1): void {
		this.dropdownListService
			.getList(this.dropdownType, {
				page,
				name: this.searchQuery.name,
				status: this.searchQuery.status,
			})
			.subscribe(data => {
				this.list = data;
				this.filtersV2Service.setPagination(data.page || 1, data.totalDocs, data.limit);
			});
	}

	openCreatePopup(item?: DropdownItem): void {
		const translationFields = this.languages?.map((language: any) => {
			return {
				inputName: language.abbreviation,
				inputValue: item ? item?.translations?.[language.abbreviation]?.name : '',
			};
		});
		const nameFields = {
			inputName: 'translations',
			inputValue: '',
			fields: translationFields,
		};
		this.dropdownValuesPopupService
			.openCreatePopup(this.translateService.instant('settings.dropdown_values.' + (item ? 'update' : 'add')), [
				nameFields,
			])
			.result.then(
				(result: any) => {
					// create or update
					const payload: { name: string; translations: any } = { name: '', translations: {} };
					Object.keys(result.translations).forEach(key => {
						result.translations[key] = { name: result.translations[key] };
					});
					payload.translations = result.translations;
					payload.name = item ? item.name : payload.translations.EN.name;
					if (item) {
						this.updateItem(item._id, payload);
					} else {
						this.createItem(payload);
					}
				},
				() => {},
			);
	}

	updateItem(id: string, payload: any): void {
		this.dropdownListService.updateItem(id, this.dropdownType, payload).subscribe(() => {
			this.toastService.show(this.translateService.instant('settings.dropdown_values.updated_successfully'), {
				classname: 'bg-success text-light',
				delay: TOAST_DEFAULT_DELAY,
			});
			this.loadItems();
		});
	}

	createItem(payload: any): void {
		this.dropdownListService.createItem(this.dropdownType, payload).subscribe(() => {
			this.toastService.show(this.translateService.instant('settings.dropdown_values.created_successfully'), {
				classname: 'bg-success text-light',
				delay: TOAST_DEFAULT_DELAY,
			});
			this.loadItems();
		});
	}

	onDelete(item: DropdownItem): void {
		this.dropdownValuesPopupService
			.openDeleteConfirmation(
				item.deleted
					? this.translateService.instant('settings.dropdown_values.restore')
					: this.translateService.instant('settings.dropdown_values.delete'),
				item.deleted
					? this.translateService.instant('settings.dropdown_values.are_you_sure_you_want_to_restore')
					: this.translateService.instant('settings.dropdown_values.are_you_sure_you_want_to_delete'),
			)
			.result.then(
				() => {
					this.deleteItem(item);
				},
				() => {},
			);
	}

	deleteItem(item: DropdownItem): void {
		this.dropdownListService.deleteItem(item._id, this.dropdownType, item.deleted).subscribe(
			() => {
				this.toastService.show(
					item.deleted
						? this.translateService.instant('settings.dropdown_values.restored_successfully')
						: this.translateService.instant('settings.dropdown_values.deleted_successfully'),
					{
						classname: 'bg-success text-light',
						delay: TOAST_DEFAULT_DELAY,
					},
				);
				this.loadItems();
			},
			() => {},
		);
	}

	submitSearch({ query, filter }: any): void {
		this.location.go(this.router.url);
		this.searchQuery.name = query;
		this.searchQuery.status = filter;
		this.changePage(1);
	}

	changePage(event: any): void {
		this.filtersV2Service.changePage(event);
		this.loadItems(event);
	}
}
