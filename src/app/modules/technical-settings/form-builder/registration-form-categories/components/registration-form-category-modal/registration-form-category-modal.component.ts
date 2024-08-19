import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { apiPaths } from '@shared/api-paths';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { RegistrationFormCategory } from '@shared/models/registration-form-category.model';
import { SystemLanguage } from '@shared/models/system-languages.model';
import { combineLatest } from 'rxjs';
import { DictionaryLanguagesService } from 'src/app/modules/technical-settings/system-languages/dictionary-languages.service';
import { RegistrationFormCategoriesService } from '../../services/registration-form-categories.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';

@Component({
	selector: 'hyr-registration-form-category-modal',
	templateUrl: './registration-form-category-modal.component.html',
	styleUrls: ['./registration-form-category-modal.component.scss'],
})
export class RegistrationFormCategoryModalComponent implements OnInit {
	@Input() category?: RegistrationFormCategory;
	modalSchema!: ModalWrapper;
	inputs: DynamicInput[] = [];
	formGroup = new FormGroup({});
	defaultLang!: SystemLanguage;
	saving = false;

	constructor(
		public activeModal: NgbActiveModal,
		private dictionaryLanguagesService: DictionaryLanguagesService,
		private registrationFormCategoriesService: RegistrationFormCategoriesService,
		private toastService: ToastService,
		private translateService: TranslateService,
	) {}

	ngOnInit(): void {
		this.initModalSchema();
		this.initInputs();
	}

	initModalSchema(): void {
		this.modalSchema = {
			title: `settings.form_builder.categories.${this.category?._id ? 'add_new' : 'update'}`,
			submitLabel: `others.${this.category?._id ? 'update' : 'create'}`,
		};
	}

	initInputs(): void {
		combineLatest([
			this.dictionaryLanguagesService.getDictionaryLanguagesList(
				apiPaths?.dictionaryLanguages?.dictionaryLanguagesList,
				{ limit: 1000 },
			),
			this.dictionaryLanguagesService.getDictionaryDefaultLanguage(),
		]).subscribe(([languages, defaultLang]) => {
			this.defaultLang = defaultLang;
			this.inputs = languages.docs.map((language: SystemLanguage) => {
				return {
					key: language.abbreviation.toUpperCase(),
					label: language?.native_name || language.name,
					type: INPUT_BUILDER_TYPES.TEXT_INPUT,
					validations: {
						exists: language._id === defaultLang._id,
					},
				} as DynamicInput;
			});
		});
	}

	submitForm(): void {
		this.formGroup.markAllAsTouched();
		if (!this.formGroup.valid) {
			return;
		}
		this.saving = true;
		const formValue = this.formGroup.value;
		const category: RegistrationFormCategory = {
			name: formValue[this.defaultLang.abbreviation.toUpperCase()],
			translations: Object.keys(formValue).reduce((translations, langAbbreviation: string) => {
				translations[langAbbreviation] = { name: formValue[langAbbreviation] };
				return translations;
			}, {}),
		};

		(this.category?._id
			? this.registrationFormCategoriesService.update(this.category._id, category)
			: this.registrationFormCategoriesService.create(category)
		).subscribe(
			() => {
				this.toastService.show(
					this.translateService.instant(
						`settings.form_builder.categories.${
							this.category?._id ? 'updated_successfully' : 'created_successfully'
						}`,
					),
					{ classname: 'bg-success text-light' },
				);
				this.activeModal.close(true);
				this.saving = false;
			},
			() => {
				this.saving = false;
			},
		);
	}
}
