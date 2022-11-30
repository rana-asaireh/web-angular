import { Component, EventEmitter, Input, OnChanges, OnInit, Output } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { Pagination } from '@shared/models/pagination.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { DropdownValuesPopupService } from '../popups/popup.service';
import { ListService } from './list.service';
import { ApiPaths, FilterStatusOptions, Item, List } from '@shared/models/dropdown-values.model';
import { DndDropEvent, DropEffect } from 'ngx-drag-drop';
import { apiPaths } from '@shared/api-paths';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { DictionaryService } from '../../dictionary/services/dictionary.service';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { getPaginationInitials } from '@shared/constants/general';
import {
	DROPDOWN_VALUES_SECTION_TYPES,
	DROPDOWN_VALUES_SECTIONS_ROUTES,
	LIMIT_50,
	LIMIT_1000,
} from '@shared/constants/inputs';
import { FormGroup } from '@angular/forms';

@Component({
	selector: 'hyr-list',
	templateUrl: './list.component.html',
	styleUrls: ['./list.component.scss'],
})
export class ListComponent implements OnInit, OnChanges {
	formGroup = new FormGroup({});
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

	pagination: Pagination = getPaginationInitials();
	list: List | null = null;
	searchQuery: any = {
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
	) {}
	ngOnChanges(): void {
		if (this.loadItem) {
			this.loadItems();
			this.loadItem = false;
		}
	}

	ngOnInit(): void {
		this.type = this.route.url.includes(DROPDOWN_VALUES_SECTIONS_ROUTES.JOB_SEEKER)
			? DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER
			: DROPDOWN_VALUES_SECTION_TYPES.JOB_POST;
		this.loadItems();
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
		this.activatedRoute.queryParams.subscribe(params => {
			const status = params.status;
			const term = params.term;
			this.listService
				.getList(
					this.apiPathsObject,
					{
						page: this.pagination.page,
						name: term,
						status,
						start_with: this.startWith,
						sort: this.isDragAndDrop ? 'order:asc' : 'createdAt: desc',
						limit: this.isDragAndDrop ? LIMIT_1000 : LIMIT_50,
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
						this.setPagination(res.page, res.totalDocs, res.limit);
					},
					() => {},
					() => {},
				);
		});
	}

	setPagination(page: number, collectionSize: number, pageSize: number): void {
		if (this.pagination) {
			this.pagination.page = page;
			this.pagination.collectionSize = collectionSize;
			this.pagination.pageSize = pageSize;
		}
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
									},
								);

								//load data from the previous page if the deleted element was the last one in the current page
								if (
									this.pagination.page > 1 &&
									this.pagination.collectionSize ===
										this.pagination.pageSize * this.pagination.page - (this.pagination.pageSize - 1)
								) {
									this.pagination.page = this.pagination.page - 1;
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

	changePage(event: any): void {
		this.setPagination(event, this.pagination.collectionSize, this.pagination.pageSize);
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
		this.pagination.page = 1;
		this.loadItems();
	}

	reset($event: FormGroup): void {
		$event.reset();
		this.searchQuery.status = FilterStatusOptions.ACTIVE;
		this.formGroup.reset();
		this.route.navigate([], { queryParams: {} });
		this.formGroup.patchValue({ status: FilterStatusOptions.ACTIVE });
	}
}
