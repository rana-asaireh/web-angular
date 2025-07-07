import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { apiPaths } from '@shared/api-paths';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { LANGUAGE } from '@shared/constants/website-settings';
import { SystemLanguage, SystemLanguages } from '@shared/models/system-languages.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { isNotNullable } from '@shared/utilities/object';
import { ApiPaths, FilterStatusOptions } from '@shared/models/dropdown-values.model';
import { DropdownValuesPopupService } from '../../admin/dropdown-values/popups/popup.service';
import { AddUpdateSettingsLanguageModalComponent } from '../add-update-settings-language-modal/add-update-settings-language-modal.component';
import { DictionaryLanguagesService } from './dictionary-languages.service';
import { FormGroup } from '@angular/forms';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';

@Component({
	selector: 'hyr-system-languages',
	templateUrl: './system-languages.component.html',
	styleUrls: ['./system-languages.component.scss'],
})
export class SystemLanguagesComponent implements OnInit {
	apiPathsObject: ApiPaths = {
		create: apiPaths?.dictionaryLanguages?.createDictionaryLanguage,
		get: '',
		delete: apiPaths?.dictionaryLanguages?.deleteDictionaryLanguage,
		list: apiPaths?.dictionaryLanguages?.dictionaryLanguagesList,
		update: apiPaths?.dictionaryLanguages?.updateDictionaryLanguage,
	};
	searchQuery = { status: FilterStatusOptions.ACTIVE };
	list!: SystemLanguages;

	constructor(
		public paginationService: PaginationService,
		private modalService: NgbModal,
		private translateService: TranslateService,
		private dictionaryLanguagesService: DictionaryLanguagesService,
		private toastService: ToastService,
		private activatedRoute: ActivatedRoute,
		private dropdownValuesPopupService: DropdownValuesPopupService,
		private filterV2Service: FiltersV2Service,
	) {}

	ngOnInit(): void {
		this.activatedRoute.queryParamMap.subscribe((params: ParamMap) => {
			// read selected filter or search term from url if exist
			const queryParams = this.activatedRoute.snapshot.queryParams;
			this.searchQuery = {
				status: queryParams.filter || FilterStatusOptions.ACTIVE,
				...(isNotNullable(queryParams?.term) && { name: queryParams?.term }),
			};
			const page = +(params.get('page') || '1');
			this.getDictionaryLanguagesList(page);
		});
	}

	getDictionaryLanguagesList(page: number): void {
		this.dictionaryLanguagesService
			.getDictionaryLanguagesList(this.apiPathsObject.list, {
				...this.searchQuery,
				page,
			})
			.subscribe(data => {
				this.list = data;
				this.paginationService.setPagination(page, data.totalDocs, data.limit);
			});
	}

	createUpdateLanguage(item?: SystemLanguage): void {
		const modalReference = this.modalService.open(AddUpdateSettingsLanguageModalComponent, {
			ariaLabelledBy: 'add-settings-language_modal',
		});
		modalReference.componentInstance.header = this.translateService.instant(
			item
				? 'settings.dropdown_values.update'
				: this.translateService.instant('settings.dropdown_values.create_new_dropdown_value', {
						dropdown_value: this.translateService.instant('fields_list.language'),
				  }),
		);
		if (item) {
			modalReference.componentInstance.language = item;
		}
		modalReference.result
			.then(data => {
				data = { ...data, is_default: data.is_default?.[0] ? 'true' : 'false' };
				if (!item) {
					this.dictionaryLanguagesService
						.createDictionaryLanguage(this.apiPathsObject.create, data)
						.subscribe(_ => {
							this.toastService.show('technical_settings.dictionary_language_added_successfully', {
								classname: 'bg-success text-light',
							});
							this.getDictionaryLanguagesList(this.paginationService.pagination.page);
						});
				} else {
					this.dictionaryLanguagesService
						.updateDictionaryLanguage(this.apiPathsObject.update, item?._id, data)
						.subscribe(_ => {
							this.toastService.show('technical_settings.dictionary_language_updated_successfully', {
								classname: 'bg-success text-light',
							});
							this.getDictionaryLanguagesList(this.paginationService.pagination.page);
						});
				}
			})
			.catch(() => {});
	}

	onDelete(item: SystemLanguage): void {
		this.dropdownValuesPopupService
			.openDeleteConfirmation(
				!item.deleted
					? this.translateService.instant('others.delete')
					: this.translateService.instant('others.restore'),
				!item.deleted
					? this.translateService.instant('settings.dropdown_values.are_you_sure_you_want_to_delete')
					: this.translateService.instant('settings.dropdown_values.are_you_sure_you_want_to_restore'),
			)
			.result.then(
				() => {
					this.dictionaryLanguagesService
						.deleteDictionaryLanguage(this.apiPathsObject.delete, item._id, item.deleted)
						.subscribe(
							() => {
								this.toastService.show(
									!item.deleted
										? this.translateService.instant('settings.dropdown_values.deleted_successfully')
										: this.translateService.instant(
												'settings.dropdown_values.restored_successfully',
										  ),
									{
										classname: 'bg-success text-light',
									},
								);

								this.getDictionaryLanguagesList(this.paginationService.pagination.page);
							},
							_ => {},
							() => {},
						);
				},
				() => {},
			);
	}

	changePage(event: number): void {
		this.paginationService.changePage(event);
	}

	canChangeOnLanguage(item: SystemLanguage): boolean {
		// TODO: to be removed later, when published languages in system
		return !(
			item?.abbreviation?.toLowerCase() === LANGUAGE.EN ||
			item?.abbreviation?.toLowerCase() === LANGUAGE.AR ||
			item?.is_default
		);
	}

	reset($event: FormGroup): void {
		$event.reset();
		this.filterV2Service.resetFilters($event);
	}
}
