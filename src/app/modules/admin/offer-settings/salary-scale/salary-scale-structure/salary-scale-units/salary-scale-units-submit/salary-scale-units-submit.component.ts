import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { Language } from '@shared/models/language';
import { LANGUAGE } from '@shared/constants/website-settings';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { TranslateService } from '@ngx-translate/core';
@Component({
	selector: 'hyr-salary-scale-units-submit',
	templateUrl: './salary-scale-units-submit.component.html',
	styleUrls: ['./salary-scale-units-submit.component.scss'],
})
export class SalaryScaleUnitsSubmitComponent implements OnInit {
	@Input() levels: any[] = [];
	@Input() units: any[] = [];
	formGroup: FormGroup = new FormGroup({});
	@Input() selectedUnit: any;
	@Input() availableLanguages: Language[] = [];
	modalSchema: ModalWrapper = {};

	constructor(public modal: NgbActiveModal, private translateService: TranslateService) {}

	ngOnInit(): void {
		this.modalSchema.title = this.selectedUnit
			? 'settings.dropdown_values.update'
			: this.translateService.instant('settings.dropdown_values.create_new_dropdown_value', {
					dropdown_value: this.translateService.instant('settings.offer_settings.unit'),
			  });
		this.modalSchema.submitLabel = this.selectedUnit ? 'others.update' : 'others.add_now';
	}

	submit(): void {
		if (this.formGroup) {
			const salaryScaleUnitTranslation = {};
			this.formGroup.value.translations.forEach((translation: any) => {
				salaryScaleUnitTranslation[Object.keys(translation)[0]] = Object.values(translation)[0];
			});
			this.formGroup.value.translations = salaryScaleUnitTranslation;
			this.formGroup.value.name = this.formGroup.value.translations[LANGUAGE.EN.toUpperCase()]?.name
				? this.formGroup.value.translations[LANGUAGE.EN.toUpperCase()]?.name
				: this.formGroup.value.translations[LANGUAGE.AR.toUpperCase()]?.name;
			this.formGroup.markAllAsTouched();
			if (!this.formGroup.invalid) {
				this.modal.close(this.formGroup?.value);
			}
		}
	}
}
