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
import { ActivatedRoute, ParamMap } from '@angular/router';
import { FilterStatusOptions } from '@shared/models/dropdown-values.model';
import { PaginateService } from '@shared/components/pagination/paginate.service';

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
		status: FilterStatusOptions.ACTIVE,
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
		public paginateService: PaginateService,
	) {}

	ngOnInit(): void {
		this.initRoles();
		this.activatedRoute.queryParamMap.subscribe((params: ParamMap) => {
			// read selected filter or search query from url if exist
			const queryParams = this.activatedRoute.snapshot.queryParams;
			this.searchQuery = {
				status: queryParams?.filter || FilterStatusOptions.ACTIVE,
				name: queryParams?.query || '',
			};
			const newSelectedPageInUrl = +(params.get('page') || '1');
			this.paginateService.pagination.page = newSelectedPageInUrl;
			this.loadItems(this.paginateService.pagination.page);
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
				this.paginateService.setPagination(data.page || 1, data.totalDocs, data.limit);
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
		this.searchQuery.name = query;
		this.searchQuery.status = filter;
	}

	changePage(event: any): void {
		this.paginateService.changePage(event);
		this.paginateService.updateURL();
	}
}
