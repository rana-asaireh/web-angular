import { Component, Input, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { DropdownItem, DropdownItems } from '@shared/models/dropdown-list-item.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { DictionaryService } from '../../dictionary/services/dictionary.service';
import { DropdownValuesPopupService } from '../popups/popup.service';
import { DropdownListService } from './dropdown-list.service';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { ALL_OPTIONS_ID } from '@shared/constants/general';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { FilterStatusOptions } from '@shared/models/dropdown-values.model';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { FormGroup } from '@angular/forms';
import { LIST_LIMIT_50 } from '@shared/constants/inputs';

@Component({
	selector: 'hyr-dropdown-list',
	templateUrl: './dropdown-list.component.html',
	styleUrls: ['./dropdown-list.component.scss'],
})
export class DropdownListComponent implements OnInit {
	@Input() dropdownType = '';
	@Input() headerTitle = '';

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
	currentUserLanguage = '';

	constructor(
		private dropdownListService: DropdownListService,
		private dropdownValuesPopupService: DropdownValuesPopupService,
		public translateService: TranslateService,
		private toastService: ToastService,
		private dictionaryService: DictionaryService,
		private currentUserService: CurrentUserService,
		private activatedRoute: ActivatedRoute,
		public paginationService: PaginationService,
		private router: Router,
	) {}

	ngOnInit(): void {
		this.currentUserLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.initRoles();
		this.activatedRoute.queryParamMap.subscribe((params: ParamMap) => {
			// read selected filter or search query from url if exist
			const queryParams = this.activatedRoute.snapshot.queryParams;
			this.searchQuery = {
				status: queryParams?.filter || FilterStatusOptions.ACTIVE,
				name: queryParams?.term || '',
			};

			this.loadItems(+(params.get('page') || '1'));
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

	loadItems(page?: number): void {
		this.dropdownListService
			.getList(this.dropdownType, {
				page: page || this.paginationService.pagination.page,
				name: this.searchQuery.name,
				status: this.searchQuery.status,
				limit: LIST_LIMIT_50,
			})
			.subscribe(data => {
				this.paginationService.setPagination(data.page || 1, data.totalDocs, LIST_LIMIT_50);
				this.list = data;
			});
	}

	openCreatePopup(item?: DropdownItem): void {
		const translationFields = this.languages?.map((language: any) => {
			return {
				inputName: language.abbreviation,
				inputLabel: language.translations?.[this.currentUserLanguage]?.input_label || language.name,
				inputValue: item ? item?.translations?.[language.abbreviation]?.name : '',
			};
		});
		const nameFields = {
			inputName: 'translations',
			inputValue: '',
			fields: translationFields,
		};

		const translateTitle = item
			? this.translateService.instant('settings.dropdown_values.update')
			: this.translateService.instant('settings.dropdown_values.create_new_dropdown_value', {
					dropdown_value: this.translateService.instant(this.headerTitle),
			  });

		this.dropdownValuesPopupService
			.openCreatePopup(translateTitle, [nameFields], undefined, item ? 'others.save_changes' : 'others.submit')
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
			});
			this.loadItems();
		});
	}

	createItem(payload: any): void {
		this.dropdownListService.createItem(this.dropdownType, payload).subscribe(() => {
			this.toastService.show(this.translateService.instant('settings.dropdown_values.created_successfully'), {
				classname: 'bg-success text-light',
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
					},
				);
				this.loadItems();
			},
			() => {},
		);
	}

	changePage(event: any): void {
		this.paginationService.changePage(event);
	}

	reset(e: FormGroup): void {
		e.reset();
		this.router.navigate([], {
			relativeTo: this.activatedRoute,
			queryParams: { page: 1 },
		});
	}
}
