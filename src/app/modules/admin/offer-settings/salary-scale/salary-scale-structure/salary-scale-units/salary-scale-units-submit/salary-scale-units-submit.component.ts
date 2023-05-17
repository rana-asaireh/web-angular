import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { Language } from '@shared/models/language';
import { LANGUAGE } from '@shared/constants/website-settings';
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

	constructor(public modal: NgbActiveModal) {}

	ngOnInit(): void {}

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
