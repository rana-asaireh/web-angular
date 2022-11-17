import { Component, OnInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { apiPaths } from '@shared/api-paths';
import { DROPDOWN_VALUES, DROPDOWN_VALUES_SECTION_TYPES } from '@shared/constants/inputs';
import { DictionaryLanguage } from '@shared/models/dictionary.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { DictionaryService } from '../../dictionary/services/dictionary.service';
import { ListService } from '../list/list.service';
import { SubmitHospitalModalComponent } from '../submit-hospital-modal/submit-hospital-modal.component';

@Component({
	selector: 'hyr-hospitals',
	templateUrl: './hospitals.component.html',
	styleUrls: ['./hospitals.component.scss'],
})
export class HospitalsComponent implements OnInit {
	apiPathsObject = apiPaths.admin.dropdownValues.hospital;
	hospital = DROPDOWN_VALUES.HOSPITAL;
	languages: DictionaryLanguage[] = [];
	loadList = false;
	type: string = DROPDOWN_VALUES_SECTION_TYPES.JOB_POST;
	nameFields: any = {};

	constructor(
		private listService: ListService,
		private modalService: NgbModal,
		private dictionaryService: DictionaryService,
		private translate: TranslateService,
		private toastService: ToastService,
	) {}
	ngOnInit(): void {
		this.dictionaryService.getAllLanguages().subscribe(result => {
			this.languages = result;
		});
	}
	onCreateItemClicked(): void {
		const translationFields = this.languages?.map((language: any) => {
			return {
				inputName: language.abbreviation,
				inputValue: '',
			};
		});
		this.nameFields = {
			inputName: 'translations',
			inputValue: '',
			fields: translationFields,
		};
		this.openSubmitHospitalModal(false);
	}

	onEditItemClicked($item: any): void {
		const translationFields = this.languages?.map((language: DictionaryLanguage) => {
			return {
				inputName: language.abbreviation,
				inputValue: $item?.item?.translations?.[language.abbreviation]?.[this.type] || $item?.[this.type] || '',
			};
		});
		this.nameFields = {
			inputName: 'translations',
			inputValue: '',
			fields: translationFields,
		};
		this.openSubmitHospitalModal(true, $item);
	}

	openSubmitHospitalModal(editMode: boolean, $item?: any) {
		const modalReference = this.modalService.open(SubmitHospitalModalComponent);
		modalReference.componentInstance.inputs = [this.nameFields];
		modalReference.componentInstance.availableLanguages = this.languages;
		if (editMode) {
			modalReference.componentInstance.editMode = true;
			modalReference.componentInstance.hospital = $item;
			modalReference.result.then(
				(result: any) => {
					this.listService.updateItem(this.apiPathsObject, $item.item._id, this.type, result).subscribe(
						() => {
							this.toastService.show(
								this.translate.instant('settings.dropdown_values.updated_successfully'),
								{
									classname: 'bg-success text-light',
								},
							);
							this.loadList = true;
						},
						_ => {},
						() => {},
					);
					this.loadList = false;
				},
				() => {},
			);
		} else if (!editMode) {
			modalReference.result?.then(
				(result: any) => {
					this.listService.createItem(this.apiPathsObject, result, this.type, 0).subscribe(
						() => {
							this.toastService.show(
								this.translate.instant('settings.dropdown_values.created_successfully'),
								{
									classname: 'bg-success text-light',
								},
							);
							this.loadList = true;
						},
						_ => {},
						() => {},
					);
					this.loadList = false;
				},
				() => {},
			);
		}
	}
}
