import { Component, EventEmitter, Input, OnChanges, OnInit, Output } from '@angular/core';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { ToastService } from '@shared/services/toast/toast.service';
import { DropdownValuesPopupService } from '../popups/popup.service';
import { ListService } from './list.service';
import { ApiPaths, Item, List } from '@shared/models/dropdown-values.model';
import { DndDropEvent, DropEffect } from 'ngx-drag-drop';
import { apiPaths } from '@shared/api-paths';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { DictionaryService } from '../../dictionary/services/dictionary.service';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import {
	DROPDOWN_VALUES_SECTION_TYPES,
	DROPDOWN_VALUES_SECTIONS_ROUTES,
	LIMIT_10,
	LIMIT_1000,
} from '@shared/constants/inputs';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';
import { Location } from '@angular/common';

@Component({
	selector: 'hyr-list',
	templateUrl: './list.component.html',
	styleUrls: ['./list.component.scss'],
})
export class ListComponent implements OnInit, OnChanges {
	@Input() apiPathsObject: ApiPaths = {
		create: '',
		get: '',
		delete: '',
		list: '',
		update: '',
	};
	@Input() title = '';
	@Input() rolePrefix = '';
	@Input() isDragAndDrop = false;
	@Input() showLettersFilter = false;
	@Input() defaultModal = true;
	@Input() extraFields?: DynamicInput[];
	@Input() loadItem = false;
	@Output() itemActionClicked = new EventEmitter<any>();

	list: List | null = null;
	searchQuery: any = {
		name: '',
		status: 'Active',
	};
	type: string = DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER;
	selectedFilter = 'active';
	startWith = '';
	canCreate = false;
	canUpdate = false;
	canDelete = false;
	languages: any[] = [];
	isAgeGroup = false;

	constructor(
		private listService: ListService,
		private route: Router,
		private dropdownValuesPopupService: DropdownValuesPopupService,
		private translate: TranslateService,
		private toastService: ToastService,
		private currentUserService: CurrentUserService,
		private dictionaryService: DictionaryService,
		private activatedRoute: ActivatedRoute,
		public filtersV2Service: FiltersV2Service,
		private location: Location,
	) {}
	ngOnChanges(): void {
		if (this.loadItem) {
			this.loadItems();
			this.loadItem = false;
		}
	}

	ngOnInit(): void {
		//read selected filter or search query from url if exist
		const queryParams = this.activatedRoute.snapshot.queryParams;
		this.selectedFilter = queryParams?.filter || 'Active';
		this.searchQuery.status = this.selectedFilter;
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
			} else if (pageNum !== this.filtersV2Service.pagination.page) {
				this.filtersV2Service.pagination.page = pageNum;
			}
			this.loadItems();
		});
		this.initRoles();
		this.dictionaryService.getAllLanguages().subscribe(result => {
			this.languages = result;
		});
		this.isAgeGroup = this.apiPathsObject === apiPaths.admin.dropdownValues.ageGroups;
	}

	initRoles(): void {
		if (this.rolePrefix) {
			this.canCreate = this.currentUserService.hasPermission(ADMIN_ROLES[this.rolePrefix + '_CREATE']);
			this.canUpdate = this.currentUserService.hasPermission(ADMIN_ROLES[this.rolePrefix + '_UPDATE']);
			this.canDelete = this.currentUserService.hasPermission(ADMIN_ROLES[this.rolePrefix + '_DELETE']);
		}
	}

	loadItems(): void {
		this.listService
			.getList(
				this.apiPathsObject,
				{
					page: this.filtersV2Service.pagination.page || 1,
					name: this.searchQuery.name,
					status: this.searchQuery.status,
					start_with: this.startWith,
					sort: this.isDragAndDrop ? 'order:asc' : 'createdAt:desc',
					limit: this.isDragAndDrop ? LIMIT_1000 : LIMIT_10,
				},
				this.type,
			)
			.subscribe(
				(res: List) => {
					this.list = {
						...res,
						docs: res.docs.sort((item1: any, item2: any) => {
							if (typeof item1.order !== 'undefined' && typeof item2.order !== 'undefined') {
								return item1.order - item2.order;
							}
							return 0;
						}),
					};
					this.filtersV2Service.setPagination(res.page, res.totalDocs, res.limit);
				},
				() => {},
				() => {},
			);
	}

	createNew(): void {
		if (this.defaultModal) {
			let extraInputFields =
				this.apiPathsObject === apiPaths.admin.dropdownValues.experienceLevels
					? [
							{
								inputName: 'experienceTo',
								inputValue: '',
							},
							{
								inputName: 'experienceFrom',
								inputValue: '',
							},
					  ]
					: [];
			let nameFields: any = {};
			if (!this.isAgeGroup) {
				const translationFields = this.languages?.map((language: any) => {
					return {
						inputName: language.abbreviation,
						inputValue: '',
					};
				});
				nameFields = {
					inputName: 'translations',
					inputValue: '',
					fields: translationFields,
				};
			} else {
				extraInputFields = [
					{
						inputName: 'min',
						inputValue: '',
					},
					{
						inputName: 'max',
						inputValue: '',
					},
				];
			}

			this.extraFields?.forEach(field => {
				field.value = '';
			});

			this.dropdownValuesPopupService
				.openCreatePopup(
					this.translate.instant('settings.dropdown_values.add'),
					[...extraInputFields, nameFields],
					this.extraFields,
				)
				.result.then(
					(result: any) => {
						let objectToSave = {};
						const translations = {};
						Object.keys(result.translations)?.forEach((key: string) => {
							translations[key] = {
								[DROPDOWN_VALUES_SECTION_TYPES.JOB_POST]: result.translations[key],
								[DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER]: result.translations[key],
							};
						});
						const extraValues = {};
						if (this.extraFields?.length) {
							this.extraFields.forEach((field: DynamicInput) => {
								extraValues[field.key] = result[field.key];
							});
						}
						objectToSave = {
							name: result.translations?.EN || result.name,
							experience_from: result.experienceFrom || undefined,
							experience_to: result.experienceTo || undefined,
							translations,
							min: result.min ? Number(result.min) : undefined,
							max: result.max ? Number(result.max) : undefined,
							...extraValues,
						};
						this.listService.createItem(this.apiPathsObject, objectToSave, this.type, 0).subscribe(
							() => {
								this.toastService.show(
									this.translate.instant('settings.dropdown_values.created_successfully'),
									{
										classname: 'bg-success text-light',
									},
								);
								this.loadItems();
							},
							_ => {},
							() => {},
						);
					},
					() => {},
				);
		} else if (!this.defaultModal) {
			this.itemActionClicked.emit();
		}
	}

	onEdit(item: Item): void {
		if (this.defaultModal) {
			let extraInputFields =
				this.apiPathsObject === apiPaths.admin.dropdownValues.experienceLevels
					? [
							{
								inputName: 'experienceTo',
								inputValue: (item as any).experience_to.toString(),
							},
							{
								inputName: 'experienceFrom',
								inputValue: (item as any).experience_from.toString(),
							},
					  ]
					: [];
			let nameFields: any = {};
			if (!this.isAgeGroup) {
				const translationFields = this.languages?.map((language: any) => {
					return {
						inputName: language.abbreviation,
						inputValue: item?.translations?.[language.abbreviation]?.[this.type] || item?.[this.type] || '',
					};
				});
				nameFields = {
					inputName: 'translations',
					inputValue: '',
					fields: translationFields,
				};
			} else {
				extraInputFields = [
					{
						inputName: 'min',
						inputValue: (item as any).min.toString(),
					},
					{
						inputName: 'max',
						inputValue: (item as any).max.toString(),
					},
				];
			}
			this.extraFields?.forEach((field: DynamicInput) => {
				field.value = item[field.key];
			});
			this.dropdownValuesPopupService
				.openCreatePopup(
					this.translate.instant('settings.dropdown_values.update'),
					[...extraInputFields, nameFields],
					this.extraFields,
				)
				.result.then(
					(result: any) => {
						let objectToSave = { ...item };
						objectToSave.name = result.translations?.EN || item.name;
						const translations = {};
						Object.keys(result.translations).forEach((key: string) => {
							if (!objectToSave.translations) {
								translations[key] = {
									[DROPDOWN_VALUES_SECTION_TYPES.JOB_POST]: result.translations[key],
									[DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER]: result.translations[key],
								};
							} else {
								objectToSave.translations[key][this.type] = result.translations?.[key];
							}
						});
						if (!objectToSave.translations) {
							objectToSave = {
								...objectToSave,
								translations,
							};
						}
						(objectToSave as any).experience_from = result.experienceFrom || undefined;
						(objectToSave as any).experience_to = result.experienceTo || undefined;
						(objectToSave as any).min = result.min ? Number(result.min) : undefined;
						(objectToSave as any).max = result.max ? Number(result.max) : undefined;
						this.extraFields?.forEach((field: DynamicInput) => {
							(objectToSave as any)[field.key] = result[field.key];
						});

						this.listService.updateItem(this.apiPathsObject, item._id, this.type, objectToSave).subscribe(
							() => {
								this.toastService.show(
									this.translate.instant('settings.dropdown_values.updated_successfully'),
									{
										classname: 'bg-success text-light',
										delay: TOAST_DEFAULT_DELAY,
									},
								);
								this.loadItems();
							},
							_ => {},
							() => {},
						);
					},
					() => {},
				);
		} else if (!this.defaultModal) {
			this.itemActionClicked.emit({ item });
		}
	}

	onDelete(item: Item): void {
		this.dropdownValuesPopupService
			.openDeleteConfirmation(
				item[this.type + '_enabled'] ? this.translate.instant('Delete') : this.translate.instant('Restore'),
				item[this.type + '_enabled']
					? this.translate.instant('settings.dropdown_values.are_you_sure_you_want_to_delete')
					: this.translate.instant('settings.dropdown_values.are_you_sure_you_want_to_restore'),
			)
			.result.then(
				() => {
					this.listService
						.deleteItem(this.apiPathsObject, item._id, this.type, !item[this.type + '_enabled'])
						.subscribe(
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

								//load data from the previous page if the deleted element was the last one in the current page
								if (
									this.filtersV2Service.pagination.page > 1 &&
									this.filtersV2Service.pagination.collectionSize ===
										this.filtersV2Service.pagination.pageSize *
											this.filtersV2Service.pagination.page -
											(this.filtersV2Service.pagination.pageSize - 1)
								) {
									this.filtersV2Service.pagination.page = this.filtersV2Service.pagination.page - 1;
								}
								this.loadItems();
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
		this.filtersV2Service.pagination.page = 1;
		this.changePage(1);
	}

	changePage(event: any): void {
		this.filtersV2Service.changePage(event);
		this.loadItems();
	}

	onDrop(event: DndDropEvent, list?: any[]): void {
		if (list && (event.dropEffect === 'copy' || event.dropEffect === 'move')) {
			let index = event.index;

			if (typeof index === 'undefined') {
				index = list.length;
			}

			list.splice(index, 0, event.data);
			if (list[index]) {
				const item = list[index];
				const objectToSave = {
					...item,
					name: item[this.type],
					order: index,
				};
				this.listService.updateItem(this.apiPathsObject, item._id, this.type, objectToSave).subscribe(() => {});
			}
		}
	}

	onDragged(item: any, list: any[], effect: DropEffect): void {
		if (effect === 'move') {
			const index = list.indexOf(item);
			list.splice(index, 1);
		}
	}

	letterSelected(letter: string): void {
		this.startWith = letter;
		this.filtersV2Service.pagination.page = 1;
		this.loadItems();
	}
}
