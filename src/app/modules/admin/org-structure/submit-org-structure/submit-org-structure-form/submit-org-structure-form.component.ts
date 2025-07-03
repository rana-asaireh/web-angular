import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { AbstractControl, FormArray, FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { Counter } from '@shared/components/form-inputs/components/counter/counter';
import { OrgStructure } from '@shared/models/org-structure';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { LogoTheme, WebsiteSettings } from '@shared/models/web-site-settings.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';

import { IMAGE_EXTENSIONS, INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { OrgStructureFieldsTranslations } from '@shared/models/job-post.model';
import { objectWithoutNullableDataV2 } from '@shared/utilities/object';

@Component({
	selector: 'hyr-submit-org-structure-form',
	templateUrl: './submit-org-structure-form.component.html',
	styleUrls: ['./submit-org-structure-form.component.scss'],
})
export class SubmitOrgStructureFormComponent implements OnInit, OnChanges {
	formGroup: FormGroup = new FormGroup({});
	@Output() formSubmitted = new EventEmitter<any>();
	@Input() isLoading = false;
	@Input() action = 'create';
	@Input() selectedLanguage = '';
	defaultLanguage = '';
	@Input() orgItemDetails: OrgStructure = {
		name: '',
		levels: [],
		final_approvers: [],
		_id: '',
		logo: { logo: '', translations: {} },
		translations: { AR: { name: '' }, EN: { name: '' } },
	};
	translationFields: OrgStructureFieldsTranslations = { AR: { name: '' }, EN: { name: '' } };
	isUploading = false;
	websiteSetting!: WebsiteSettings;

	name: InputBase<string> = new TextBox({
		key: 'name',
		label: 'settings.org_structure.name_of_organization_structure',
		placeholder: 'others.enter_v2',
		validation: {
			required: true,
		},
	});
	orgLevelsCounter = new Counter({
		key: 'orgLevelsCounter',
		value: 1,
		label: 'settings.org_structure.num_of_levels',
		validation: {
			required: true,
		},
		config: {
			isDisabled: true,
		},
	});

	levelName: InputBase<string> = new TextBox({
		key: 'name',
		label: '',
		value: '',
		placeholder: 'others.enter_v2',
		validation: {
			required: true,
		},
		config: {
			hideTopLabel: true,
		},
	});
	language = '';
	logoUpload!: DynamicInput;
	logoData: LogoTheme = { logo: '', translations: {} };
	constructor(
		private inputsGenerator: InputsGeneratorService,
		private fb: FormBuilder,
		private toastService: ToastService,
		private translate: TranslateService,
		private websiteSettingService: WebsiteSettingsService,
		public modalService: NgbModal,
	) {}

	ngOnInit(): void {
		this.defaultLanguage = this.selectedLanguage;
		this.changeLanguage(this.selectedLanguage);
		this.websiteSetting = this.websiteSettingService.getWebsiteSettings();
	}

	ngOnChanges(change: SimpleChanges): void {
		this.formGroup.addControl('name', this.inputsGenerator.generateFormControl(this.name));
		this.formGroup.addControl('orgLevelsCounter', this.inputsGenerator.generateFormControl(this.orgLevelsCounter));
		// generate and populate update form when org item details available
		if (this.action === 'update' && change.orgItemDetails) {
			this.populateOrgStructureFormData();
		} else {
			this.formGroup.addControl(
				'levels',
				new FormArray([
					new FormGroup({
						name: this.inputsGenerator.generateFormControl(this.levelName),
					}),
				]),
			);
			this.initializeUploadLogo();
		}
	}

	get levels(): FormArray {
		return this.formGroup.get('levels') as FormArray;
	}

	levelGroup(index: number): FormGroup {
		return this.levels.controls[index] as FormGroup;
	}

	// build and populate update form with data
	populateOrgStructureFormData(): void {
		if (this.orgItemDetails.levels) {
			this.formGroup = this.fb.group({
				name: new FormControl(this.orgItemDetails.translations?.[this.selectedLanguage]?.name),
				orgLevelsCounter: this.inputsGenerator.generateFormControl(this.orgLevelsCounter),
				levels: this.fb.array(
					this.orgItemDetails.levels.map(() => {
						return new FormGroup({
							name: this.inputsGenerator.generateFormControl(this.name),
						});
					}),
				),
			});

			this.formGroup.controls.orgLevelsCounter.patchValue(this.levels.length);
			this.orgLevelsCounter = { ...this.orgLevelsCounter, value: this.levels.length };
			this.levels.patchValue(this.orgItemDetails.levels);
		}
		this.logoData = this.orgItemDetails.logo;
		this.translationFields = this.orgItemDetails.translations;
		this.initializeUploadLogo(true);
	}

	addLevel(): void {
		this.levels.push(
			new FormGroup({
				name: this.inputsGenerator.generateFormControl(this.levelName),
			}),
		);
		this.formGroup.controls.orgLevelsCounter.patchValue(this.levels.length);
	}

	removeLastLevel(): void {
		this.levels.removeAt(this.levels.length - 1);
		this.formGroup.controls.orgLevelsCounter.patchValue(this.levels.length);
	}

	onSubmit(): void {
		this.formGroup.markAllAsTouched();
		if (this.levels.controls.length < 1) {
			this.toastService.show(this.translate.instant('settings.org_structure.at_least_one_level_required'), {
				classname: 'bg-danger text-light',
			});
			return;
		}
		if (
			this.formGroup.valid &&
			this.action !== 'create' &&
			this.orgItemDetails.levels.length > this.formGroup.value.levels?.length
		) {
			const modal = this.modalService.open(ModalComponent, { centered: true });
			modal.componentInstance.body = this.translate.instant(
				'settings.org_structure.are_you_sure_you_want_to_update',
			);
			modal.componentInstance.header = 'settings.dropdown_values.update';
			modal.componentInstance.confirmationType = 'submit';
			modal.componentInstance.submitLabel = 'others.update';

			modal.result.then(result => {
				if (result) {
					this.submitForm();
				}
			});
		} else if (this.formGroup.valid) {
			this.submitForm();
		}
	}

	submitForm(): void {
		this.translationFields[this.selectedLanguage].name = this.formGroup?.value?.name;
		this.formGroup.value.levels.map((level: any, index: number) => {
			level.order = index + 1;
			if (this.action === 'update') {
				level.id = this.orgItemDetails.levels.filter((item: any) => item.order === index + 1)[0]?._id;
			}
		});
		this.formGroup.value.logo = this.logoData;
		this.formGroup.value.main = false;
		this.formSubmitted.emit({
			...this.formGroup.value,
			name: this.translationFields?.[this.defaultLanguage]?.name,
			translations: objectWithoutNullableDataV2(this.translationFields),
		});
	}

	initializeUploadLogo(patchValue: boolean = false): void {
		this.logoUpload = {
			key: 'logo',
			label: 'settings.theme.logo',
			type: INPUT_BUILDER_TYPES.UPLOAD,
			config: {
				accept: 'image/*',
				extensions: IMAGE_EXTENSIONS,
				hideTopLabel: true,
				icon: 'upload_file',
				showPreviewContainer: true,
				fileUploadType: 'with-button',
				isCropEnabled: true,
			},
		};
		if (patchValue) {
			this.logoUpload.answer = [
				this.logoData?.translations?.[this.selectedLanguage] ||
					this.logoData?.logo ||
					this.websiteSetting?.logo.logo,
			];
			if (!this.logoData.logo) {
				this.logoData.logo = this.websiteSetting?.logo.logo;
				this.logoData.translations[this.selectedLanguage] = this.websiteSetting?.logo.logo;
			}
		}
	}

	uploadStatus($event: { isUploading: boolean }): void {
		this.isUploading = $event.isUploading;
	}

	get logoForm(): AbstractControl {
		return this.formGroup?.controls?.logo;
	}

	changeLanguage(language: string) {
		this.modifyFormTranslationsOnLanguageChange({ language });
		this.selectedLanguage = language;
		this.logoUpload = {
			...this.logoUpload,
			answer: [this.logoData.translations?.[language]],
		};
		this.logoForm?.patchValue(this.logoData?.translations?.[language]);
	}

	modifyFormTranslationsOnLanguageChange({ language }: { language: string }): void {
		this.name = { ...this.name, validation: { required: this.defaultLanguage === language } };
		if (!this.translationFields[this.selectedLanguage]) {
			this.translationFields[this.selectedLanguage] = { name: '' };
		}
		this.translationFields[this.selectedLanguage].name = this.formGroup.value.name;
		this.formGroup.controls.name.patchValue(this.translationFields?.[language]?.name);
	}

	updateLogo($event: any): void {
		const fileKey = $event.uploadResponse.file_key;
		if (this.selectedLanguage === this.defaultLanguage) {
			this.logoData.logo = fileKey;
		}
		this.logoData.translations[this.selectedLanguage] = fileKey;
	}

	removeLogo(): void {
		if (this.selectedLanguage === this.defaultLanguage) {
			this.logoData.logo = '';
		}
		delete this.logoData?.translations?.[this.selectedLanguage];
	}
}
