import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ADMIN_ROLES, TOAST_DEFAULT_DELAY, getPaginationInitials } from '@shared/constants';
import {
	CategoryDictionaryItem,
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
	list: CategoryDictionaryItem[] = []; // remove this
	searchQuery = '';

	constructor(
		private currentUserService: CurrentUserService,
		public modalService: NgbModal,
		private dictionaryService: DictionaryService,
		private toastService: ToastService,
		private translateService: TranslateService,
		private route: ActivatedRoute,
	) {}

	ngOnInit(): void {
		this.canCreate = this.currentUserService.hasPermission(ADMIN_ROLES.DICTIONARY_CREATE);
		this.canEdit = this.currentUserService.hasPermission(ADMIN_ROLES.DICTIONARY_UPDATE);
		this.canDelete = this.currentUserService.hasPermission(ADMIN_ROLES.DICTIONARY_DELETE);
		this.canSync = this.currentUserService.hasPermission(ADMIN_ROLES.DICTIONARY_SYNC);
		this.route.paramMap.subscribe((params: ParamMap) => {
			this.category = params.get('category') as string;
			this.loadDictionaryItems();
		});
	}

	searchSubmitted({ query }: any): void {
		this.searchQuery = query;
		this.pagination.page = 1;
		this.loadDictionaryItems();
	}

	openCreateDictionaryModal(formValue?: any, dictionaryItem?: CategoryDictionaryItem): void {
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

	openEditDictionaryModal(dictionaryItem: CategoryDictionaryItem): void {
		const formValue = {
			key: dictionaryItem.en.key,
			english: dictionaryItem.en.value,
			arabic: dictionaryItem.ar.value,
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
			this.loadDictionaryItems();
		});
	}

	editDictionaryItem(formValue: any, dictionaryItem: CategoryDictionaryItem): void {
		const englishEntry: DictionaryItem = {
			lang: 'en',
			category: dictionaryItem.en.category,
			key: dictionaryItem.en.key,
			value: formValue.english,
		};
		const arabicEntry: DictionaryItem = {
			lang: 'ar',
			category: dictionaryItem.ar.category,
			key: dictionaryItem.ar.key,
			value: formValue.arabic,
		};
		combineLatest([
			this.dictionaryService.updateItem(dictionaryItem.en._id || '', englishEntry),
			this.dictionaryService.updateItem(dictionaryItem.ar._id || '', arabicEntry),
		]).subscribe(([]) => {
			this.toastService.show(
				this.translateService.instant('settings.dictionary.dictionary_entry_updated_successfully'),
				{ classname: 'bg-success text-light', delay: TOAST_DEFAULT_DELAY },
			);
			this.loadDictionaryItems();
		});
	}

	deleteDictionaryItem(dictionaryItem: CategoryDictionaryItem): void {
		const modal = this.modalService.open(ModalComponent);
		modal.componentInstance.body = this.translateService.instant(
			'settings.dictionary.delete_dictionary_confirmation_body',
		);
		modal.result
			.then(
				() => {
					// delete
					combineLatest([
						this.dictionaryService.deleteItem(dictionaryItem.en._id || ''),
						this.dictionaryService.deleteItem(dictionaryItem.ar._id || ''),
					]).subscribe(([]) => {
						this.toastService.show(
							this.translateService.instant('settings.dictionary.dictionary_entry_deleted_successfully'),
							{ classname: 'bg-success text-light', delay: TOAST_DEFAULT_DELAY },
						);
						this.loadDictionaryItems();
					});
				},
				() => {},
			)
			.catch(() => {})
			.finally();
	}

	loadDictionaryItems(): void {
		// send params
		// this.pagination.page
		// this.searchQuery
		this.dictionaryService.getItemsByCategory(this.category).subscribe(res => {
			// this.dictionaryItemsList = res;
			// this.setPagination(res.page, res.totalDocs, res.limit);
			this.list = res;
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
		this.loadDictionaryItems();
	}

	syncTranslations(): void {}
}
