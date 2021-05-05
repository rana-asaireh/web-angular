import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ADMIN_ROLES, TOAST_DEFAULT_DELAY } from '@shared/constants';
import { DictionaryItem } from '@shared/models/dictionary.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { CreateDictionaryComponent } from '../create-dictionary/create-dictionary.component';
import { DictionaryService } from '../services/dictionary.service';
import { combineLatest } from 'rxjs';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';

@Component({
	selector: 'hyr-dictionary-list',
	templateUrl: './dictionary-list.component.html',
	styleUrls: ['./dictionary-list.component.scss'],
})
export class DictionaryListComponent implements OnInit {
	canCreate = false;
	canEdit = false;
	canDelete = false;

	constructor(
		private currentUserService: CurrentUserService,
		public modalService: NgbModal,
		private dictionaryService: DictionaryService,
		private toastService: ToastService,
		private translateService: TranslateService,
	) {}

	ngOnInit(): void {
		this.canCreate = this.currentUserService.hasPermission(ADMIN_ROLES.DICTIONARY_CREATE);
		this.canEdit = this.currentUserService.hasPermission(ADMIN_ROLES.DICTIONARY_UPDATE);
		this.canDelete = this.currentUserService.hasPermission(ADMIN_ROLES.DICTIONARY_DELETE);
	}

	searchSubmitted(event: any): void {
		console.log(event);
	}

	openCreateDictionaryModal(): void {
		const modal = this.modalService.open(CreateDictionaryComponent);
		const form = new FormGroup({});
		modal.componentInstance.form = form;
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
			category: 'dashboard', // change this to the actual category
			key: formValue.key,
			value: formValue.english,
		};

		const arabicEntry: DictionaryItem = {
			lang: 'ar',
			category: 'dashboard', // change this to the actual category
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
}
