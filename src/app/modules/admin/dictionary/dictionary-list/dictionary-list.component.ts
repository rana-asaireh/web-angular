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
import { ADMIN_ROLES } from '@shared/constants/roles';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { upperCase } from '@shared/utilities/string';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { dictionarySchema } from '../schemas/dictionary-schema';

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
	noResultsFound = false;
	languages: DictionaryLanguage[] = [];
	isFilterShown = false;
	offcanvasSchema = { title: 'others.side_filter_new' };
	dictionarySchema = dictionarySchema;
	websiteSettings!: WebsiteSettings;

	constructor(
		private currentUserService: CurrentUserService,
		public modalService: NgbModal,
		private dictionaryService: DictionaryService,
		private toastService: ToastService,
		private translateService: TranslateService,
		private route: ActivatedRoute,
		public paginationService: PaginationService,
		private router: Router,
		private websiteSettingsService: WebsiteSettingsService,
	) {}

	ngOnInit(): void {
		this.canCreate = this.currentUserService.hasPermission(ADMIN_ROLES.DICTIONARY_CREATE);
		this.canEdit = this.currentUserService.hasPermission(ADMIN_ROLES.DICTIONARY_UPDATE);
		this.canDelete = this.currentUserService.hasPermission(ADMIN_ROLES.DICTIONARY_DELETE);
		this.canSync = this.currentUserService.hasPermission(ADMIN_ROLES.DICTIONARY_SYNC);
		this.route.queryParamMap.subscribe((params: ParamMap) => {
			// read selected filter or search query from url if exist
			const queryParams = this.route.snapshot.queryParams;
			this.searchQuery = queryParams?.term || '';
			this.category = queryParams?.category || '';

			this.paginationService.pagination.page = +(params.get('page') || '1');
			this.loadDictionaryItems(this.paginationService.pagination.page);
		});
		this.getAllLanguages();
		this.getWebsiteSettings();
	}

	openCreateDictionaryModal(formValue?: any, dictionaryItem?: DictionaryItemGetModel): void {
		const modal = this.modalService.open(CreateDictionaryComponent, { size: 'lg' });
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
			category: dictionaryItem.category,
		};
		dictionaryItem.value.forEach(langValue => {
			formValue[langValue.lang._id] = langValue.value;
		});
		this.openCreateDictionaryModal(formValue, dictionaryItem);
	}

	createDictionaryItem(formValue: any): void {
		const requests: Observable<any>[] = [];
		Object.keys(formValue).forEach(formValueKey => {
			if (formValueKey !== 'key' && formValueKey !== 'category') {
				const dictionaryEntry: Dictionary = {
					lang: formValueKey,
					category: formValue.category,
					key: formValue.key,
					value: formValue[formValueKey],
				};
				requests.push(this.dictionaryService.createItem(dictionaryEntry));
			}
		});
		combineLatest(requests).subscribe(([]) => {
			this.toastService.show(
				this.translateService.instant('settings.dictionary.dictionary_entry_created_successfully'),
				{ classname: 'bg-success text-light' },
			);
			this.loadDictionaryItems(this.paginationService.pagination.page);
			this.refreshTranslations();
		});
	}

	editDictionaryItem(formValue: any, dictionaryItem: DictionaryItemGetModel): void {
		const requests: Observable<any>[] = [];
		this.languages.forEach(language => {
			const dictionaryEntry: Dictionary = {
				lang: language._id,
				category: dictionaryItem.category,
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
				{ classname: 'bg-success text-light' },
			);
			this.loadDictionaryItems(this.paginationService.pagination.page);
			this.refreshTranslations();
		});
	}

	deleteDictionaryItem(dictionaryItem: DictionaryItemGetModel): void {
		const modal = this.modalService.open(ModalComponent, { centered: true });
		modal.componentInstance.body = this.translateService.instant(
			'settings.dictionary.delete_dictionary_confirmation_body',
		);
		modal.componentInstance.header = this.translateService.instant('settings.dropdown_values.delete');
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
							{ classname: 'bg-success text-light' },
						);
						this.loadDictionaryItems(this.paginationService.pagination.page);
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
			.getTranslations({
				sort: 'category:asc,key:asc',
				page: page || 1,
				term: this.searchQuery,
				category: this.category,
			})
			.subscribe(res => {
				this.dictionaryItemsList = res;
				this.noResultsFound = !res.docs.length;
				this.paginationService.setPagination(res.page, res.totalDocs, res.limit);
			});
	}

	changePage(event: any): void {
		this.paginationService.changePage(event);
	}

	syncTranslations(): void {
		this.dictionaryService.syncTranslations().subscribe(() => {
			this.toastService.show(
				this.translateService.instant('settings.dictionary.dictionary_synced_successfully'),
				{ classname: 'bg-success text-light' },
			);
			this.refreshTranslations();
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
			data.forEach((item: DictionaryLanguage) => {
				if (item.translations) {
					item.name =
						item.translations[upperCase(this.currentUserService.getCurrentLanguage())].name || item.name;
				}
			});
			this.languages = data;
		});
	}

	getWebsiteSettings(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe((websiteSettings: WebsiteSettings) => {
			this.websiteSettings = websiteSettings;
		});
	}

	reset($event: FormGroup): void {
		$event.reset();
		this.router.navigate([], { queryParams: {} });
	}
}
