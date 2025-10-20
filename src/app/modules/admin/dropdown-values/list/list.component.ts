import { Component, EventEmitter, Input, OnChanges, OnInit, Output } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { ToastService } from '@shared/services/toast/toast.service';
import { DropdownValuesPopupService } from '../popups/popup.service';
import { ListService } from './list.service';
import { ApiPaths, FilterStatusOptions, Item, List } from '@shared/models/dropdown-values.model';
import { DndDropEvent, DropEffect, EffectAllowed } from 'ngx-drag-drop';
import { apiPaths } from '@shared/api-paths';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { DictionaryService } from '../../dictionary/services/dictionary.service';
import { DynamicInput, Validations } from '@shared/models/dynamic-input.model';
import { ADMIN_ROLES } from '@shared/constants/roles';
import {
	DROPDOWN_VALUES_SECTION_TYPES,
	DROPDOWN_VALUES_SECTIONS_ROUTES,
	UNLIMITED_LIST_LIMIT,
	LIST_LIMIT_50,
	CONTROLLER_TYPES,
} from '@shared/constants/inputs';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { isNotNullable } from '@shared/utilities/object';
import { FormGroup } from '@angular/forms';
import { FormInputConfig } from '@shared/components/form-inputs/input-base';
import { SKILL_REGEX, STUDY_MAJOR_REGEX } from '@shared/constants/regex';
import { dropDownsSchema, DropdownTypeModel } from '../dropdowns-schema';
import { combineLatest } from 'rxjs';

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
	@Input() headerTitle = '';
	@Input() rolePrefix = '';
	@Input() isDragAndDrop = false;
	@Input() showLettersFilter = false;
	@Input() defaultModal = true;
	@Input() extraFields?: DynamicInput[];
	@Input() loadItem = false;
	@Input() isIconCard = false;
	@Input() dropdownType = '';
	@Output() itemActionClicked = new EventEmitter<any>();
	docsCopy: Item[] = [];
	dndEffectAllowed: EffectAllowed = 'move';
	newItemIndex: number | undefined;
	objectToSave!: Item;
	list: List | null = null;
	searchQuery: any = {
		name: '',
		status: FilterStatusOptions.ACTIVE,
	};
	type: string = DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER;
	selectedFilter = FilterStatusOptions.ACTIVE;
	startWith = '';
	canCreate = false;
	canUpdate = false;
	canDelete = false;
	languages: any[] = [];
	isAgeGroup = false;
	searchInputValue = '';
	language = '';
	isEmployer = false;
	isReset = false;
	isExpectedMonthlySalaryPercentageRanges = false;
	nameValidations: Validations = {};
	nameConfig: FormInputConfig<unknown>['config'] = {};
	currentUserLanguage = '';

	constructor(
		private listService: ListService,
		private route: Router,
		private dropdownValuesPopupService: DropdownValuesPopupService,
		private translate: TranslateService,
		private toastService: ToastService,
		private currentUserService: CurrentUserService,
		private dictionaryService: DictionaryService,
		private activatedRoute: ActivatedRoute,
		public paginationService: PaginationService,
	) {}

	ngOnChanges(): void {
		if (this.loadItem) {
			this.loadItems();
			this.loadItem = false;
		}
	}

	ngOnInit(): void {
		this.currentUserLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.type = this.route.url.includes(DROPDOWN_VALUES_SECTIONS_ROUTES.JOB_SEEKER)
			? DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER
			: this.route.url.includes(DROPDOWN_VALUES_SECTIONS_ROUTES.EMPLOYER)
			? DROPDOWN_VALUES_SECTION_TYPES.EMPLOYER
			: DROPDOWN_VALUES_SECTION_TYPES.JOB_POST;
		this.language = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.prepareSubscriptionParams();
	}

	prepareSubscriptionParams(): void {
		combineLatest([this.activatedRoute.params, this.activatedRoute.queryParamMap]).subscribe(
			//dropdownType from dynamic param, or from component input as in Hospital,
			//since hospital is not being send via path: ':dropdownType'
			// as it is has it is own route
			([{}, params]) => {
				const { dropdownType = this.dropdownType || '' } = this.activatedRoute.snapshot.params;
				console.log('dropdownType', dropdownType);
				const queryParams = this.activatedRoute.snapshot.queryParams;
				if (dropdownType) {
					this.list = null;
					this.startWith = queryParams?.start_with || '';
					this.initializeData({ dropdownType });
				}
				this.selectedFilter = queryParams?.filter || FilterStatusOptions.ACTIVE;
				this.searchQuery = { status: this.selectedFilter, name: queryParams?.term || '' };
				this.searchInputValue = queryParams?.term || '';
				this.paginationService.pagination.page = +(params.get('page') || '1');
				this.loadItems({ page: +(params.get('page') || '1') });
			},
		);
	}

	initializeData({ dropdownType }: { dropdownType: string }): void {
		const dropdownConfig = dropDownsSchema?.[this.type]?.[dropdownType];
		if (dropdownConfig) {
			this.initializeComponentConfig({ dropdownConfig });
		}
		this.initRoles();
		this.dictionaryService.getAllLanguages().subscribe(result => {
			this.languages = result;
		});
		this.isAgeGroup = this.apiPathsObject === apiPaths.admin.dropdownValues.ageGroups;
		this.isEmployer = this.type === DROPDOWN_VALUES_SECTION_TYPES.EMPLOYER;
		this.isExpectedMonthlySalaryPercentageRanges =
			this.apiPathsObject === apiPaths.admin.dropdownValues.expected_monthly_salary_percentage_ranges;
		if (this.apiPathsObject === apiPaths.admin.dropdownValues.skills) {
			this.initValidations(
				{ pattern: SKILL_REGEX, min: 2, max: 100 },
				{ custom_hint: 'validation.alpha_num_hint' },
			);
		} else if (this.apiPathsObject === apiPaths.admin.dropdownValues.studyMajors) {
			this.initValidations(
				{ pattern: STUDY_MAJOR_REGEX, min: 4, max: 100 },
				{ custom_hint: 'validation.alpha_num_space_hint' },
			);
		}
	}
	initializeComponentConfig({ dropdownConfig }: { dropdownConfig: DropdownTypeModel }): void {
		const {
			apiPathsObject = {
				create: '',
				get: '',
				delete: '',
				list: '',
				update: '',
			},
			headerTitle = '',
			rolePrefix = '',
			showLettersFilter = false,
			defaultModal = true,
			extraFields = [],
			loadItem = false,
		} = dropdownConfig;
		const { isDragAndDrop = false, isIconCard = false } = dropdownConfig?.schemaConfig || {};
		this.apiPathsObject = apiPathsObject;
		this.headerTitle = headerTitle;
		this.rolePrefix = rolePrefix;
		this.isDragAndDrop = isDragAndDrop;
		this.showLettersFilter = showLettersFilter;
		this.defaultModal = defaultModal;
		this.extraFields = extraFields;
		this.loadItem = loadItem;
		this.isIconCard = isIconCard;
	}

	initRoles(): void {
		if (this.rolePrefix) {
			this.canCreate = this.currentUserService.hasPermission(ADMIN_ROLES[this.rolePrefix + '_CREATE']);
			this.canUpdate = this.currentUserService.hasPermission(ADMIN_ROLES[this.rolePrefix + '_UPDATE']);
			this.canDelete = this.currentUserService.hasPermission(ADMIN_ROLES[this.rolePrefix + '_DELETE']);
		}
	}

	initValidations(
		validation: { pattern: RegExp; min: number; max: number },
		nameConfig: { custom_hint: string },
	): void {
		this.nameValidations = validation;
		this.nameConfig = nameConfig;
	}

	loadItems(params?: { page: number }): void {
		this.listService
			.getList(
				this.apiPathsObject,
				{
					page: params?.page || this.paginationService.pagination.page || 1,
					name: this.searchQuery.name,
					status: this.searchQuery.status,
					start_with: this.startWith,
					sort: this.isDragAndDrop ? 'order:asc' : 'created_at:desc',
					limit: this.isDragAndDrop ? UNLIMITED_LIST_LIMIT : LIST_LIMIT_50,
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
					if (this.isDragAndDrop) {
						this.docsCopy = [...this.list.docs];
					}
					this.paginationService.setPagination(res.page, res.totalDocs, res.limit);
					this.dndEffectAllowed = 'move';
				},
				() => {
					this.dndEffectAllowed = 'move';
				},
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
			if (!this.isAgeGroup && !this.isExpectedMonthlySalaryPercentageRanges) {
				const translationFields = this.languages?.map((language: any) => {
					return {
						inputName: language.abbreviation,
						inputLabel: language.translations?.[this.currentUserLanguage]?.input_label || language.name,
						inputValue: '',
					};
				});
				nameFields = {
					inputName: 'translations',
					inputValue: '',
					validations: this.nameValidations,
					config: this.nameConfig,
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
				if (field.type !== CONTROLLER_TYPES.COLOR_PICKER) {
					field.value = '';
				}
			});

			const translateTitle = this.translate.instant('settings.dropdown_values.create_new_dropdown_value', {
				dropdown_value: this.translate.instant(this.headerTitle),
			});
			this.dropdownValuesPopupService
				.openCreatePopup(translateTitle, [...extraInputFields, nameFields], this.extraFields, 'others.submit')
				.result.then(
					(result: any) => {
						let objectToSave = {};
						const translations = {};
						Object.keys(result.translations)?.forEach((key: string) => {
							translations[key] = {
								...(this.isEmployer
									? { [DROPDOWN_VALUES_SECTION_TYPES.EMPLOYER]: result.translations[key] }
									: {
											[DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER]: result.translations[key],
											[DROPDOWN_VALUES_SECTION_TYPES.JOB_POST]: result.translations[key],
									  }),
							};
						});
						const extraValues = {};
						if (this.extraFields?.length) {
							this.extraFields.forEach((field: DynamicInput) => {
								if (isNotNullable(result[field.key])) {
									extraValues[field.key] = result[field.key];
								}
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
			if (!this.isAgeGroup && !this.isExpectedMonthlySalaryPercentageRanges) {
				const translationFields = this.languages?.map((language: any) => {
					return {
						inputName: language.abbreviation,
						inputLabel: language.translations?.[this.currentUserLanguage]?.input_label || language.name,
						inputValue: item?.translations?.[language.abbreviation]?.[this.type] || item?.[this.type] || '',
					};
				});
				nameFields = {
					inputName: 'translations',
					inputValue: '',
					validations: this.nameValidations,
					config: this.nameConfig,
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
			const clonedExtraFields = JSON.parse(JSON.stringify(this.extraFields));
			clonedExtraFields?.forEach((field: DynamicInput) => {
				field.value = item[field.key];
			});
			this.dropdownValuesPopupService
				.openCreatePopup(
					this.translate.instant('settings.dropdown_values.update'),
					[...extraInputFields, nameFields],
					clonedExtraFields,
				)
				.result.then(
					(result: any) => {
						let objectToSave = { ...item };
						objectToSave.name = result.translations?.EN || item.name;
						const translations = {};
						Object.keys(result.translations).forEach((key: string) => {
							if (!objectToSave.translations) {
								translations[key] = {
									...(this.isEmployer
										? { [DROPDOWN_VALUES_SECTION_TYPES.EMPLOYER]: result.translations[key] }
										: {
												[DROPDOWN_VALUES_SECTION_TYPES.JOB_POST]: result.translations[key],
												[DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER]: result.translations[key],
										  }),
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
							_ => {
								this.loadItems();
							},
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
				(this.isEmployer ? !item.deleted : item[this.type + '_enabled'])
					? this.translate.instant('settings.dropdown_values.delete')
					: this.translate.instant('settings.dropdown_values.restore'),
				(this.isEmployer ? !item.deleted : item[this.type + '_enabled'])
					? this.translate.instant('settings.dropdown_values.are_you_sure_you_want_to_delete')
					: this.translate.instant('settings.dropdown_values.are_you_sure_you_want_to_restore'),
			)
			.result.then(
				() => {
					this.listService
						.deleteItem(
							this.apiPathsObject,
							item._id,
							this.type,
							this.isEmployer ? !!item.deleted : !item[this.type + '_enabled'],
						)
						.subscribe(
							() => {
								this.toastService.show(
									(this.isEmployer ? !item.deleted : item[this.type + '_enabled'])
										? this.translate.instant('settings.dropdown_values.deleted_successfully')
										: this.translate.instant('settings.dropdown_values.restored_successfully'),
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
	}

	changePage(event: any): void {
		this.paginationService.changePage(event);
	}

	onDrop(event: DndDropEvent, list?: Item[]): void {
		if (list && (event.dropEffect === 'copy' || event.dropEffect === 'move')) {
			this.newItemIndex = event.index;
			if (typeof this.newItemIndex === 'undefined') {
				this.newItemIndex = list.length;
			}

			list.splice(this.newItemIndex - 1, 0, event.data);
		}
	}

	// in DND Events ,onDragged(dndmoved) is called after OnDrop call .
	// Note : previous comment is tested manually
	onDragged(item: Item, list: any[], effect: DropEffect): void {
		if (effect === 'move') {
			const oldItemIndex = list.indexOf(item);
			list.splice(oldItemIndex, 1);

			if (typeof this.newItemIndex === 'undefined') {
				this.newItemIndex = list.length;
			}

			// handled ordering with it's special cases
			this.objectToSave = {
				...item,
				name: item[this.type],
				order: this.docsCopy[
					(this.newItemIndex > oldItemIndex
						? this.newItemIndex
						: oldItemIndex - this.newItemIndex === 1
						? oldItemIndex
						: this.newItemIndex + 1) - 2
				].order,
			};
			this.dndEffectAllowed = 'none';
			this.listService.updateItem(this.apiPathsObject, item._id, this.type, this.objectToSave).subscribe(
				() => {
					this.loadItems();
				},
				() => {
					this.dndEffectAllowed = 'move';
				},
			);
		}
	}

	letterSelected(letter: string): void {
		this.startWith = letter;
		this.route.navigate([], {
			relativeTo: this.activatedRoute,
			queryParams: { start_with: this.startWith, page: 1 },
			queryParamsHandling: 'merge',
		});
	}

	reset($event: FormGroup): void {
		if (this.startWith) {
			this.letterSelected('');
		}
		$event.reset();
		this.searchQuery.status = FilterStatusOptions.ACTIVE;
		this.formGroup.reset();
		this.route.navigate([], { queryParams: {} });
		this.formGroup.patchValue({ status: FilterStatusOptions.ACTIVE });
	}
}
