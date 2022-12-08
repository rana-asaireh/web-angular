import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import {
	DictionaryItemGetModel,
	CategoryDictionaryItemsGetModel,
	DictionaryLanguage,
	Dictionary,
} from '@shared/models/dictionary.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { CreateDictionaryComponent } from '../create-dictionary/create-dictionary.component';
import { DictionaryService } from '../services/dictionary.service';
import { combineLatest, Observable } from 'rxjs';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { LeftNavService } from '@shared/components/left-nav/left-nav.service';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { Location } from '@angular/common';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';

@Component({
	selector: 'hyr-dictionary-list',
	templateUrl: './dictionary-list.component.html',
	styleUrls: ['./dictionary-list.component.scss'],
})
export class DictionaryListComponent implements OnInit {
	canCreate = false;
	canEdit = false;
	canDelete = false;
	canSync = false;
	category = '';
	dictionaryItemsList!: CategoryDictionaryItemsGetModel;
	searchQuery = '';
	form: FormGroup = new FormGroup({});
	noResultsFound = false;
	languages: DictionaryLanguage[] = [];

	constructor(
		private currentUserService: CurrentUserService,
		public modalService: NgbModal,
		private dictionaryService: DictionaryService,
		private toastService: ToastService,
		private translateService: TranslateService,
		private route: ActivatedRoute,
		private leftNavService: LeftNavService,
		private router: Router,
		private location: Location,
		public filtersV2Service: FiltersV2Service,
	) {}

	ngOnInit(): void {
		//read selected filter or search query from url if exist
		const queryParams = this.route.snapshot.queryParams;
		this.searchQuery = queryParams?.query || '';

		this.canCreate = this.currentUserService.hasPermission(ADMIN_ROLES.DICTIONARY_CREATE);
		this.canEdit = this.currentUserService.hasPermission(ADMIN_ROLES.DICTIONARY_UPDATE);
		this.canDelete = this.currentUserService.hasPermission(ADMIN_ROLES.DICTIONARY_DELETE);
		this.canSync = this.currentUserService.hasPermission(ADMIN_ROLES.DICTIONARY_SYNC);
		this.route.paramMap.subscribe((params: ParamMap) => {
			const pageNum = Number(params?.get('page'));
			if (this.filtersV2Service.submitClicked) {
				this.filtersV2Service.pagination.page = 1;
				this.filtersV2Service.changePageInUrl(pageNum, 1);
				this.filtersV2Service.submitClicked = false;
			} else if (pageNum !== this.filtersV2Service.pagination.page && pageNum > 1) {
				this.filtersV2Service.pagination.page = pageNum;
			}
			this.category = params.get('category') as string;
			this.form.reset();
			this.loadDictionaryItems(this.filtersV2Service.pagination.page || 1);
		});
		this.getAllLanguages();
	}

	searchSubmitted({ query }: any): void {
		this.location.go(this.router.url);
		this.searchQuery = query;
		this.changePage(1);
	}

	openCreateDictionaryModal(formValue?: any, dictionaryItem?: DictionaryItemGetModel): void {
		const modal = this.modalService.open(CreateDictionaryComponent);
		modal.componentInstance.languages = this.languages;
		if (formValue) {
			modal.componentInstance.formValue = formValue;
		}
		modal.result
			.then(
				submittedFormValue => {
					// submit
					if (formValue && dictionaryItem) {
						// edit dictionary Item
						this.editDictionaryItem(submittedFormValue, dictionaryItem);
					} else {
						// create new dictionary item
						this.createDictionaryItem(submittedFormValue);
					}
				},
				() => {},
			)
			.catch(() => {})
			.finally();
	}

	openEditDictionaryModal(dictionaryItem: DictionaryItemGetModel): void {
		const formValue = {
			key: dictionaryItem.key,
		};
		dictionaryItem.value.forEach(langValue => {
			formValue[langValue.lang._id] = langValue.value;
		});
		this.openCreateDictionaryModal(formValue, dictionaryItem);
	}

	createDictionaryItem(formValue: any): void {
		const requests: Observable<any>[] = [];
		Object.keys(formValue).forEach(formValueKey => {
			if (formValueKey !== 'key') {
				const dictionaryEntry: Dictionary = {
					lang: formValueKey,
					category: this.category,
					key: formValue.key,
					value: formValue[formValueKey],
				};
				requests.push(this.dictionaryService.createItem(dictionaryEntry));
			}
		});
		combineLatest(requests).subscribe(([]) => {
			this.toastService.show(
				this.translateService.instant('settings.dictionary.dictionary_entry_created_successfully'),
				{ classname: 'bg-success text-light', delay: TOAST_DEFAULT_DELAY },
			);
			this.loadDictionaryItems(this.filtersV2Service.pagination.page);
			this.refreshTranslations();
		});
	}

	editDictionaryItem(formValue: any, dictionaryItem: DictionaryItemGetModel): void {
		const requests: Observable<any>[] = [];
		this.languages.forEach(language => {
			const dictionaryEntry: Dictionary = {
				lang: language._id,
				category: this.category,
				key: dictionaryItem.key,
				value: formValue[language._id],
			};
			const langItem = dictionaryItem.value.find(langValue => langValue.lang._id === language._id);
			if (langItem) {
				requests.push(this.dictionaryService.updateItem(langItem?._id || '', dictionaryEntry));
			} else {
				requests.push(this.dictionaryService.createItem(dictionaryEntry));
			}
		});

		combineLatest(requests).subscribe(([]) => {
			this.toastService.show(
				this.translateService.instant('settings.dictionary.dictionary_entry_updated_successfully'),
				{ classname: 'bg-success text-light', delay: TOAST_DEFAULT_DELAY },
			);
			this.loadDictionaryItems(this.filtersV2Service.pagination.page);
			this.refreshTranslations();
		});
	}

	deleteDictionaryItem(dictionaryItem: DictionaryItemGetModel): void {
		const modal = this.modalService.open(ModalComponent);
		modal.componentInstance.body = this.translateService.instant(
			'settings.dictionary.delete_dictionary_confirmation_body',
		);
		modal.result
			.then(
				() => {
					// delete
					const requests: Observable<any>[] = [];
					dictionaryItem.value.forEach(langItem => {
						requests.push(this.dictionaryService.deleteItem(langItem?._id || ''));
					});
					combineLatest(requests).subscribe(([]) => {
						this.toastService.show(
							this.translateService.instant('settings.dictionary.dictionary_entry_deleted_successfully'),
							{ classname: 'bg-success text-light', delay: TOAST_DEFAULT_DELAY },
						);
						this.loadDictionaryItems(this.filtersV2Service.pagination.page);
						this.refreshTranslations();
					});
				},
				() => {},
			)
			.catch(() => {})
			.finally();
	}

	loadDictionaryItems(page?: number): void {
		this.dictionaryService
			.getItemsByCategory(this.category, { sort: 'key:asc', page: page || 1, term: this.searchQuery })
			.subscribe(res => {
				this.dictionaryItemsList = res;
				this.noResultsFound = !res.docs.length;
				this.filtersV2Service.setPagination(res.page, res.totalDocs, res.limit);
			});
	}

	changePage(event: any): void {
		this.filtersV2Service.changePage(event);
		this.loadDictionaryItems(event);
	}

	syncTranslations(): void {
		this.dictionaryService.syncTranslations().subscribe(() => {
			this.toastService.show(
				this.translateService.instant('settings.dictionary.dictionary_synced_successfully'),
				{ classname: 'bg-success text-light', delay: TOAST_DEFAULT_DELAY },
			);
			this.refreshTranslations();
			// let left-nav component reload dictionary categories after sync
			this.leftNavService.reloadDictionaryCategories();
			this.loadDictionaryItems();
		});
	}

	refreshTranslations(): void {
		this.translateService.use(this.translateService.currentLang || this.translateService.getDefaultLang());
		this.translateService.reloadLang(this.translateService.currentLang).subscribe(res => {
			// set the translations after reload to trigger onTranslationChange
			this.translateService.setTranslation(this.translateService.currentLang, res);
		});
	}

	getLanguageValue(lang: DictionaryLanguage, dictionaryItem: DictionaryItemGetModel): string {
		return dictionaryItem.value.find(value => value.lang._id === lang._id)?.value || '';
	}

	getAllLanguages(): void {
		this.dictionaryService.getAllLanguages().subscribe(data => {
			this.languages = data;
		});
	}
}
