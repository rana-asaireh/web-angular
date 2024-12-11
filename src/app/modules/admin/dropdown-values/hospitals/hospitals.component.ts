import { Component, OnInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { apiPaths } from '@shared/api-paths';
import { DROPDOWN_VALUES_SECTION_TYPES } from '@shared/constants/inputs';
import { DictionaryLanguage } from '@shared/models/dictionary.model';
import { Hospital } from '@shared/models/hospital.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { DictionaryService } from '../../dictionary/services/dictionary.service';
import { ListService } from '../list/list.service';
import { SubmitHospitalModalComponent } from '../submit-hospital-modal/submit-hospital-modal.component';
import { DROPDOWN_VALUES } from '@shared/constants/inputs';

@Component({
	selector: 'hyr-hospitals',
	templateUrl: './hospitals.component.html',
	styleUrls: ['./hospitals.component.scss'],
})
export class HospitalsComponent implements OnInit {
	apiPathsObject = apiPaths.admin.dropdownValues.hospital;
	languages: DictionaryLanguage[] = [];
	loadList = false;
	type: string = DROPDOWN_VALUES_SECTION_TYPES.JOB_POST;
	dropdownType = '';
	dropdownValues = DROPDOWN_VALUES;

	constructor(
		private listService: ListService,
		private modalService: NgbModal,
		private dictionaryService: DictionaryService,
		private translate: TranslateService,
		private toastService: ToastService,
	) {}

	ngOnInit(): void {
		this.getLanguages();
	}

	getLanguages(): void {
		this.dictionaryService.getAllLanguages().subscribe(result => {
			this.languages = result;
		});
	}

	openSubmitHospitalModal($hospital?: Hospital | undefined): void {
		const modalReference = this.modalService.open(SubmitHospitalModalComponent);
		modalReference.componentInstance.availableLanguages = this.languages;
		if ($hospital !== undefined) {
			modalReference.componentInstance.hospital = $hospital;
			modalReference.result.then(
				result => {
					this.listService.updateItem(this.apiPathsObject, $hospital._id, this.type, result).subscribe(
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
		} else {
			modalReference.result?.then(
				result => {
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
