import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ADMIN_ROLES, TOAST_DEFAULT_DELAY, getPaginationInitials } from '@shared/constants';
import { CategoryDictionaryItemsGetModel, DictionaryItem } from '@shared/models/dictionary.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { CreateDictionaryComponent } from '../create-dictionary/create-dictionary.component';
import { DictionaryService } from '../services/dictionary.service';
import { combineLatest } from 'rxjs';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { Pagination } from '@shared/models/pagination.model';

@Component({
	selector: 'hyr-dictionary-list',
	templateUrl: './dictionary-list.component.html',
	styleUrls: ['./dictionary-list.component.scss'],
})
export class DictionaryListComponent implements OnInit {
	canCreate = false;
	canEdit = false;
	canDelete = false;
	category = '';
	dictionaryItemsList!: CategoryDictionaryItemsGetModel;
	pagination: Pagination = getPaginationInitials();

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
		this.route.paramMap.subscribe((params: ParamMap) => {
			this.category = params.get('category') as string;
		});
	}

	searchSubmitted(event: any): void {
		console.log(event);
	}

	openCreateDictionaryModal(editMode = false): void {
		const modal = this.modalService.open(CreateDictionaryComponent);
		const form = new FormGroup({});
		modal.componentInstance.form = form;
		modal.componentInstance.disableKey = editMode;
		modal.result
			.then(
				() => {
					// submit
					this.createDictionaryItem(form.value);
				},
				() => {},
			)
			.catch(() => {})
			.finally();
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
		});
	}

	loadDictionaryItems(): void {
		// send params
		this.dictionaryService.getItemsByCategory(this.category).subscribe(res => {
			this.dictionaryItemsList = res;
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
		this.loadDictionaryItems();
	}
}
