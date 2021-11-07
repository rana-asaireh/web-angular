import { Component, Input, OnInit } from '@angular/core';
import { getPaginationInitials } from '@shared/constants';
import { Pagination } from '@shared/models/pagination.model';
// import { ListService } from '../list/list.service';

@Component({
	selector: 'hyr-dropdown-list',
	templateUrl: './dropdown-list.component.html',
	styleUrls: ['./dropdown-list.component.scss'],
})
export class DropdownListComponent implements OnInit {
	@Input() dropdownType = '';
	@Input() title = '';
	pagination: Pagination = getPaginationInitials();
	list: any;
	searchQuery: any = {
		name: '',
		status: 'Active',
	};
	canCreate = false;
	canUpdate = false;
	canDelete = false;
	// languages: any[] = [];
	constructor() // private listService: ListService,
	// private dropdownValuesPopupService: DropdownValuesPopupService,
	// private translate: TranslateService,
	// private toastService: ToastService,
	// private currentUserService: CurrentUserService,
	// private dictionaryService: DictionaryService,
	{}

	ngOnInit(): void {
		// this.loadItems();
		this.initRoles();
		// this.dictionaryService.getAllLanguages().subscribe(result => {
		// 	this.languages = result;
		// });
	}

	initRoles(): void {
		// TODO: use permissions
		this.canCreate = true;
		this.canUpdate = true;
		this.canDelete = true;
	}

	// loadItems(): void {
	// 	this.listService
	// 		.getList(
	// 			this.apiPathsObject,
	// 			{
	// 				page: this.pagination.page,
	// 				name: this.searchQuery.name,
	// 				status: this.searchQuery.status,
	// 				startWith: this.startWith,
	// 				sortBy: this.isDragAndDrop ? 'order:asc' : '',
	// 			},
	// 			this.type,
	// 			this.hasTranslations,
	// 		)
	// 		.subscribe(
	// 			(res: List) => {
	// 				this.list = res;
	// 				this.setPagination(res.page, res.totalDocs, res.limit);
	// 			},
	// 			() => {},
	// 			() => {},
	// 		);
	// }

	setPagination(page: number, collectionSize: number, pageSize: number): void {
		if (this.pagination) {
			this.pagination.page = page;
			this.pagination.collectionSize = collectionSize;
			this.pagination.pageSize = pageSize;
		}
	}

	// createNew(): void {
	// 	let nameFields: any;
	// 	if (this.hasTranslations) {
	// 		const translationFields = this.languages?.map((language: any) => {
	// 			return {
	// 				inputName: language.abbreviation,
	// 				inputValue: '',
	// 			};
	// 		});
	// 		nameFields = {
	// 			inputName: 'translations',
	// 			inputValue: '',
	// 			fields: translationFields,
	// 		};
	// 	} else {
	// 		nameFields = {
	// 			inputName: 'name',
	// 			inputValue: '',
	// 		};
	// 	}
	// 	const extraInputFields =
	// 		this.apiPathsObject === apiPaths.admin.dropdownValues.experienceLevels
	// 			? [
	// 					{
	// 						inputName: 'experienceTo',
	// 						inputValue: '',
	// 					},
	// 					{
	// 						inputName: 'experienceFrom',
	// 						inputValue: '',
	// 					},
	// 			  ]
	// 			: [];
	// 	this.dropdownValuesPopupService
	// 		.openCreatePopup(this.translate.instant('settings.dropdown_values.add'), [...extraInputFields, nameFields])
	// 		.result.then(
	// 			(result: any) => {
	// 				let objectToSave = {};
	// 				if (this.hasTranslations) {
	// 					const translations = {};
	// 					Object.keys(result.translations)?.forEach((key: string) => {
	// 						translations[key] = {
	// 							[DROPDOWN_VALUES_SECTION_TYPES.JOB_POST]: result.translations[key],
	// 							[DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER]: result.translations[key],
	// 						};
	// 					});
	// 					objectToSave = {
	// 						name: result.translations?.EN || result.name,
	// 						experience_from: result.experienceFrom || undefined,
	// 						experience_to: result.experienceTo || undefined,
	// 						translations,
	// 					};
	// 				} else {
	// 					objectToSave = {
	// 						name: result.name,
	// 						experience_from: result.experienceFrom || undefined,
	// 						experience_to: result.experienceTo || undefined,
	// 					};
	// 				}
	// 				this.listService.createItem(this.apiPathsObject, objectToSave, this.type, 0).subscribe(
	// 					() => {
	// 						this.toastService.show(
	// 							this.translate.instant('settings.dropdown_values.created_successfully'),
	// 							{
	// 								classname: 'bg-success text-light',
	// 								delay: TOAST_DEFAULT_DELAY,
	// 							},
	// 						);

	// 						this.loadItems();
	// 					},
	// 					_ => {},
	// 					() => {},
	// 				);
	// 			},
	// 			() => {},
	// 		);
	// }

	// onEdit(item: Item): void {
	// 	const extraInputFields =
	// 		this.apiPathsObject === apiPaths.admin.dropdownValues.experienceLevels
	// 			? [
	// 					{
	// 						inputName: 'experienceTo',
	// 						inputValue: (item as any).experience_to.toString(),
	// 					},
	// 					{
	// 						inputName: 'experienceFrom',
	// 						inputValue: (item as any).experience_from.toString(),
	// 					},
	// 			  ]
	// 			: [];
	// 	let nameFields: any;
	// 	if (this.hasTranslations) {
	// 		const translationFields = this.languages?.map((language: any) => {
	// 			return {
	// 				inputName: language.abbreviation,
	// 				inputValue: item?.translations?.[language.abbreviation]?.[this.type] || item?.[this.type] || '',
	// 			};
	// 		});
	// 		nameFields = {
	// 			inputName: 'translations',
	// 			inputValue: '',
	// 			fields: translationFields,
	// 		};
	// 	} else {
	// 		nameFields = {
	// 			inputName: 'name',
	// 			inputValue: item[this.type] || item.name,
	// 		};
	// 	}
	// 	this.dropdownValuesPopupService
	// 		.openCreatePopup(this.translate.instant('settings.dropdown_values.update'), [
	// 			...extraInputFields,
	// 			nameFields,
	// 		])
	// 		.result.then(
	// 			(result: any) => {
	// 				let objectToSave = { ...item };
	// 				if (this.hasTranslations) {
	// 					objectToSave.name = result.translations?.EN || item.name;
	// 					const translations = {};
	// 					Object.keys(result.translations).forEach((key: string) => {
	// 						if (!objectToSave.translations) {
	// 							translations[key] = {
	// 								[DROPDOWN_VALUES_SECTION_TYPES.JOB_POST]: result.translations[key],
	// 								[DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER]: result.translations[key],
	// 							};
	// 						} else {
	// 							objectToSave.translations[key][this.type] = result.translations?.[key];
	// 						}
	// 					});
	// 					if (!objectToSave.translations) {
	// 						objectToSave = {
	// 							...objectToSave,
	// 							translations,
	// 						};
	// 					}
	// 					(objectToSave as any).experience_from = result.experienceFrom || undefined;
	// 					(objectToSave as any).experience_to = result.experienceTo || undefined;
	// 				} else {
	// 					objectToSave.name = result.name;
	// 					(objectToSave as any).experience_from = result.experienceFrom || undefined;
	// 					(objectToSave as any).experience_to = result.experienceTo || undefined;
	// 				}

	// 				this.listService.updateItem(this.apiPathsObject, item._id, this.type, objectToSave).subscribe(
	// 					() => {
	// 						this.toastService.show(
	// 							this.translate.instant('settings.dropdown_values.updated_successfully'),
	// 							{
	// 								classname: 'bg-success text-light',
	// 								delay: TOAST_DEFAULT_DELAY,
	// 							},
	// 						);
	// 						this.loadItems();
	// 					},
	// 					_ => {},
	// 					() => {},
	// 				);
	// 			},
	// 			() => {},
	// 		);
	// }

	// onDelete(item: Item): void {
	// 	this.dropdownValuesPopupService
	// 		.openDeleteConfirmation(
	// 			item[this.type + '_enabled'] ? this.translate.instant('Delete') : this.translate.instant('Restore'),
	// 			item[this.type + '_enabled']
	// 				? this.translate.instant('settings.dropdown_values.are_you_sure_you_want_to_delete')
	// 				: this.translate.instant('settings.dropdown_values.are_you_sure_you_want_to_restore'),
	// 		)
	// 		.result.then(
	// 			() => {
	// 				this.listService
	// 					.deleteItem(this.apiPathsObject, item._id, this.type, !item[this.type + '_enabled'])
	// 					.subscribe(
	// 						() => {
	// 							this.toastService.show(
	// 								item[this.type + '_enabled']
	// 									? this.translate.instant('settings.dropdown_values.deleted_successfully')
	// 									: this.translate.instant('settings.dropdown_values.restored_successfully'),
	// 								{
	// 									classname: 'bg-success text-light',
	// 									delay: TOAST_DEFAULT_DELAY,
	// 								},
	// 							);
	// 							this.loadItems();
	// 						},
	// 						_ => {},
	// 						() => {},
	// 					);
	// 			},
	// 			() => {},
	// 		);
	// }

	submitSearch({ query, filter }: any): void {
		this.searchQuery.name = query;
		this.searchQuery.status = filter;
		this.pagination.page = 1;
		// this.loadItems();
	}

	changePage(event: any): void {
		this.setPagination(event, this.pagination.collectionSize, this.pagination.pageSize);
		// this.loadItems();
	}
}
