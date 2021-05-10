import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ADMIN_ROLES, TOAST_DEFAULT_DELAY, getPaginationInitials } from '@shared/constants';
import {
	DictionaryItemGetModel,
	CategoryDictionaryItemsGetModel,
	DictionaryItem,
} from '@shared/models/dictionary.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { CreateDictionaryComponent } from '../create-dictionary/create-dictionary.component';
import { DictionaryService } from '../services/dictionary.service';
import { combineLatest } from 'rxjs';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { Pagination } from '@shared/models/pagination.model';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { LeftNavService } from '@shared/components/left-nav/left-nav.service';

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
	pagination: Pagination = getPaginationInitials();
	searchQuery = '';
	form: FormGroup = new FormGroup({});
	noResultsFound = false;

	constructor(
		private currentUserService: CurrentUserService,
		public modalService: NgbModal,
		private dictionaryService: DictionaryService,
		private toastService: ToastService,
		private translateService: TranslateService,
		private route: ActivatedRoute,
		private leftNavService: LeftNavService,
	) {}

	ngOnInit(): void {
		this.canCreate = this.currentUserService.hasPermission(ADMIN_ROLES.DICTIONARY_CREATE);
		this.canEdit = this.currentUserService.hasPermission(ADMIN_ROLES.DICTIONARY_UPDATE);
		this.canDelete = this.currentUserService.hasPermission(ADMIN_ROLES.DICTIONARY_DELETE);
		this.canSync = this.currentUserService.hasPermission(ADMIN_ROLES.DICTIONARY_SYNC);
		this.route.paramMap.subscribe((params: ParamMap) => {
			this.category = params.get('category') as string;
			this.searchQuery = '';
			this.form.reset();
			this.loadDictionaryItems();
		});
	}

	searchSubmitted({ query }: any): void {
		this.searchQuery = query;
		this.pagination.page = 1;
		this.loadDictionaryItems();
	}

	openCreateDictionaryModal(formValue?: any, dictionaryItem?: DictionaryItemGetModel): void {
		const modal = this.modalService.open(CreateDictionaryComponent);
		const form = new FormGroup({});
		modal.componentInstance.form = form;
		if (formValue) {
			modal.componentInstance.formValue = formValue;
		}
		modal.result
			.then(
				() => {
					// submit
					if (formValue && dictionaryItem) {
						// edit dictionary Item
						this.editDictionaryItem(form.value, dictionaryItem);
					} else {
						// create new dictionary item
						this.createDictionaryItem(form.value);
					}
				},
				() => {},
			)
			.catch(() => {})
			.finally();
	}

	openEditDictionaryModal(dictionaryItem: DictionaryItemGetModel): void {
		const englishItem = dictionaryItem.value.find(item => item.lang === 'en');
		const arabicItem = dictionaryItem.value.find(item => item.lang === 'ar');
		const formValue = {
			key: dictionaryItem.key,
			english: englishItem?.value,
			arabic: arabicItem?.value,
		};
		this.openCreateDictionaryModal(formValue, dictionaryItem);
	}

	createDictionaryItem(formValue: any): void {
		const englishEntry: DictionaryItem = {
			lang: 'en',
			category: this.category,
			key: formValue.key,
			value: formValue.english,
		};
		const arabicEntry: DictionaryItem = {
			lang: 'ar',
			category: this.category,
			key: formValue.key,
			value: formValue.arabic,
		};
		combineLatest([
			this.dictionaryService.createItem(englishEntry),
			this.dictionaryService.createItem(arabicEntry),
		]).subscribe(([]) => {
			this.toastService.show(
				this.translateService.instant('settings.dictionary.dictionary_entry_created_successfully'),
				{ classname: 'bg-success text-light', delay: TOAST_DEFAULT_DELAY },
			);
			this.loadDictionaryItems(this.pagination.page);
			this.refreshTranslations();
		});
	}

	editDictionaryItem(formValue: any, dictionaryItem: DictionaryItemGetModel): void {
		const englishItem = dictionaryItem.value.find(item => item.lang === 'en');
		const arabicItem = dictionaryItem.value.find(item => item.lang === 'ar');
		const englishEntry: DictionaryItem = {
			lang: 'en',
			category: this.category,
			key: dictionaryItem.key,
			value: formValue.english,
		};
		const arabicEntry: DictionaryItem = {
			lang: 'ar',
			category: this.category,
			key: dictionaryItem.key,
			value: formValue.arabic,
		};
		const requests = [];

		if (englishItem) {
			requests.push(this.dictionaryService.updateItem(englishItem?._id || '', englishEntry));
		} else {
			requests.push(this.dictionaryService.createItem(englishEntry));
		}

		if (arabicItem) {
			requests.push(this.dictionaryService.updateItem(arabicItem?._id || '', arabicEntry));
		} else {
			requests.push(this.dictionaryService.createItem(arabicEntry));
		}

		combineLatest(requests).subscribe(([]) => {
			this.toastService.show(
				this.translateService.instant('settings.dictionary.dictionary_entry_updated_successfully'),
				{ classname: 'bg-success text-light', delay: TOAST_DEFAULT_DELAY },
			);
			this.loadDictionaryItems(this.pagination.page);
			this.refreshTranslations();
		});
	}

	deleteDictionaryItem(dictionaryItem: DictionaryItemGetModel): void {
		const englishItem = dictionaryItem.value.find(item => item.lang === 'en');
		const arabicItem = dictionaryItem.value.find(item => item.lang === 'ar');
		const requests: any[] = [];
		if (englishItem) {
			requests.push(this.dictionaryService.deleteItem(englishItem?._id || ''));
		}
		if (arabicItem) {
			requests.push(this.dictionaryService.deleteItem(arabicItem?._id || ''));
		}
		const modal = this.modalService.open(ModalComponent);
		modal.componentInstance.body = this.translateService.instant(
			'settings.dictionary.delete_dictionary_confirmation_body',
		);
		modal.result
			.then(
				() => {
					// delete
					combineLatest(requests).subscribe(([]) => {
						this.toastService.show(
							this.translateService.instant('settings.dictionary.dictionary_entry_deleted_successfully'),
							{ classname: 'bg-success text-light', delay: TOAST_DEFAULT_DELAY },
						);
						this.loadDictionaryItems(this.pagination.page);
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
				this.setPagination(res.page, res.totalDocs, res.limit);
			});
	}

	setPagination(page: number, collectionSize: number, pageSize: number): void {
		if (this.pagination) {
			this.pagination.page = page;
			this.pagination.collectionSize = collectionSize;
			this.pagination.pageSize = pageSize;
		} else {
			this.pagination = getPaginationInitials();
		}
	}

	changePage(event: any): void {
		this.setPagination(event, this.pagination.collectionSize, this.pagination.pageSize);
		this.loadDictionaryItems(this.pagination.page);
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
		});
	}

	refreshTranslations(): void {
		this.translateService.use(this.translateService.currentLang || this.translateService.getDefaultLang());
		this.translateService.reloadLang(this.translateService.currentLang).subscribe(res => {
			// set the translations after reload to trigger onTranslationChange
			this.translateService.setTranslation(this.translateService.currentLang, res);
		});
	}

	getEnglishValue(dictionaryItem: DictionaryItemGetModel): string {
		return dictionaryItem.value.find(item => item.lang === 'en')?.value || '';
	}

	getArabicValue(dictionaryItem: DictionaryItemGetModel): string {
		return dictionaryItem.value.find(item => item.lang === 'ar')?.value || '';
	}
}
