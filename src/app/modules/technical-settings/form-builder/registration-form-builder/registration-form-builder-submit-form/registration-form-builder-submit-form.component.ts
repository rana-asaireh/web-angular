import { Component, OnInit } from '@angular/core';
import { FormArray, FormControl, FormGroup, Validators } from '@angular/forms';
import { DynamicInput, SearchEvent } from '@shared/models/dynamic-input.model';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { FieldsBuilderService } from '../../services/fields-builder.service';
import { JobSeekerDynamicField } from '@shared/models/job-seeker-dynamic-field.model';
import { RegistrationFormSettingsModalComponent } from '../components/registration-form-settings-modal/registration-form-settings-modal.component';
import { ToastService } from '@shared/services/toast/toast.service';
import { RegistrationFormBuilderService } from '../../services/registration-form-builder.service';
import { scrollToFirstInvalidControl } from '@shared/utilities/scroll-to';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import {
	RegistrationForm,
	RegistrationFormSection,
	RegistrationFormStep,
} from '@shared/models/registration-form.model';
import { combineLatest } from 'rxjs';
import { COMPOSITE, REDIRECT_AFTER_TIME } from '@shared/constants/general';
import { DROPDOWN_VALUES, INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { RegistrationFormCategoriesService } from '../../registration-form-categories/services/registration-form-categories.service';
import {
	RegistrationFormCategory,
	RegistrationFormCategoryList,
} from '@shared/models/registration-form-category.model';
import { LANGUAGE } from '@shared/constants/website-settings';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-registration-form-builder',
	templateUrl: './registration-form-builder-submit-form.component.html',
	styleUrls: ['./registration-form-builder-submit-form.component.scss'],
})
export class RegistrationFormBuilderSubmitFormComponent implements OnInit {
	activeStepNumber = 0;
	isCreateBtnDisabled = false;
	registrationFormId = '';
	registrationFormData: RegistrationForm | undefined;
	mainRegistrationFormGroup: FormGroup = new FormGroup({});
	formSteps: RegistrationFormStep[] = [];
	availableInputsList: DynamicInput[] = [];
	formName: DynamicInput = {
		key: 'formName',
		label: '',
		placeholder: 'settings.form_builder.form_name',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: {
			exists: true,
		},
		config: {
			hideTopLabel: true,
			focus: true,
			classes: 'fs-20 font-weight-bold bg-body primary-border',
		},
	};
	advancedSettings: { arabic_name: string; icon: string; image: string; is_background: boolean } = {
		arabic_name: '',
		icon: '',
		image: '',
		is_background: false,
	};
	categoryInput: DynamicInput = {
		key: 'category',
		label: '',
		placeholder: 'settings.form_builder.category',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		config: {
			hideTopLabel: true,
		},
	};
	moveTypes = {
		INTERNAL: 'internal',
		EXTERNAL: 'external',
	};
	currentMoveType = this.moveTypes.EXTERNAL;
	websiteSettings!: WebsiteSettings;
	lang = LANGUAGE.EN;
	descriptionEnInput: DynamicInput = {
		key: 'description_en',
		label: 'settings.form_builder.form_description_en_label',
		placeholder: 'Enter',
		type: INPUT_BUILDER_TYPES.FREE_TEXT,
		config: {
			removeControllerOnDestroy: true,
			hideTopLabel: false,
			rows: 5,
		},
	};
	DEFAULT_HINT = {
		name: '',
		translations: {
			AR: { name: '' },
			EN: { name: '' },
		},
	};
	descriptionArInput: DynamicInput = {
		key: 'description_ar',
		label: 'settings.form_builder.form_description_ar_label',
		placeholder: 'Enter',
		type: INPUT_BUILDER_TYPES.FREE_TEXT,
		config: {
			removeControllerOnDestroy: true,
			hideTopLabel: false,
			rows: 5,
		},
	};

	constructor(
		public modalService: NgbModal,
		public translateService: TranslateService,
		private fieldsBuilderService: FieldsBuilderService,
		private registrationFormBuilderService: RegistrationFormBuilderService,
		private toastService: ToastService,
		private activatedRoute: ActivatedRoute,
		private router: Router,
		private webisteSettingsService: WebsiteSettingsService,
		private registrationFormCategoriesService: RegistrationFormCategoriesService,
		private currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {
		this.initLang();
		this.loadWebsiteSettings();
		this.getAvailableInputsList();
		this.defineStepsFormArray();
		this.activatedRoute.paramMap.subscribe((params: ParamMap) => {
			this.registrationFormId = params.get('id') as string;
			if (this.registrationFormId) {
				this.initFormDetailsAndAvailableInputsList();
			} else {
				this.addNewStep();
			}
		});
		if (this.websiteSettings.registration_form_categories_enabled) {
			this.loadCategories();
		}
	}

	get formStepsArray(): FormArray {
		return this.mainRegistrationFormGroup.get('formSteps') as FormArray;
	}

	get formSectionArray(): FormArray {
		return (this.formStepsArray.controls?.[this.activeStepNumber] as FormGroup)?.controls?.sections as FormArray;
	}

	initLang(): void {
		this.lang = (this.currentUserService.getCurrentLanguage() || LANGUAGE.EN).toUpperCase();
	}

	loadWebsiteSettings(): void {
		this.websiteSettings = this.webisteSettingsService.getWebsiteSettings();
	}

	loadCategories($event?: SearchEvent): void {
		this.registrationFormCategoriesService
			.getList({
				name: $event?.data?.term || '',
			})
			.subscribe((categoryList: RegistrationFormCategoryList) => {
				this.categoryInput = {
					...this.categoryInput,
					options: categoryList.docs.map((category: RegistrationFormCategory) => {
						return {
							_id: category._id || '',
							option: category.translations?.[this.lang]?.name || category.name,
						};
					}),
				};
			});
	}

	initFormDetailsAndAvailableInputsList(): void {
		combineLatest([
			this.registrationFormBuilderService.getRegistrationFormDetails(this.registrationFormId),
			this.fieldsBuilderService.getAvailableInputsList({ limit: 500, with_upload: false }),
		]).subscribe(([registrationFormDetails, availableInputsList]) => {
			this.registrationFormData = registrationFormDetails;
			const { description, category, name } = registrationFormDetails;
			this.mainRegistrationFormGroup.patchValue({
				formName: name,
				category: typeof category === 'string' ? category : category?._id,
				description_en: description?.translations?.EN || '',
				description_ar: description?.translations?.AR || '',
			});
			if (category && typeof category !== 'string') {
				this.categoryInput = {
					...this.categoryInput,
					config: {
						...(this.categoryInput.config || {}),
						currentOption: {
							id: -1,
							key: category._id,
							value: category.name,
						},
					},
				};
			}
			this.advancedSettings.arabic_name = registrationFormDetails.translations?.AR.name || '';
			this.advancedSettings.icon = registrationFormDetails.icon;
			this.advancedSettings.image = registrationFormDetails.image;
			this.advancedSettings.is_background = registrationFormDetails.is_background;
			registrationFormDetails.steps.forEach((step: RegistrationFormStep) => {
				this.addNewStep(step, false);
			});
			this.availableInputsList = availableInputsList.docs;
			this.loopAvailableFieldsToRemoveSelected();
		});
	}

	defineStepsFormArray(): void {
		this.mainRegistrationFormGroup.addControl('formSteps', new FormArray([]));
	}

	getAvailableInputsList(removeAlreadySelectedFields = false): void {
		this.fieldsBuilderService
			.getAvailableInputsList({ limit: 500, with_upload: false })
			.subscribe((data: JobSeekerDynamicField) => {
				this.availableInputsList = data.docs;
				if (removeAlreadySelectedFields) {
					this.loopAvailableFieldsToRemoveSelected();
				}
			});
	}

	loopAvailableFieldsToRemoveSelected(): void {
		this.formSteps.forEach((step: RegistrationFormStep) => {
			step.sections.forEach((section: RegistrationFormSection) => {
				// remove field from fields list if already selected
				section.fields?.forEach((field: DynamicInput) => {
					field.children?.forEach((compositeField: DynamicInput) => {
						this.removeItemFromAvailableInputsList(compositeField.key as string);
					});
					this.removeItemFromAvailableInputsList(field.key as string);
				});
			});
		});
	}

	updateMoveFieldType(moveType: string): void {
		this.currentMoveType = moveType;
	}

	addNewStep(
		step: RegistrationFormStep = { order: 1, steps_count: 1, title: '', sections: [{ title: '', fields: [] }] },
		selectLastStep = true,
	): void {
		// when add new step if the step don't have data[sections] we need to init new section
		step.order = step.order + 1;
		this.formSteps.push(step);

		// generate section form items based on how many in the step
		const sectionsGroups: FormGroup[] = [];
		step.sections.forEach((section: RegistrationFormSection) => {
			sectionsGroups.push(new FormGroup({ sectionTitle: new FormControl(section.title) }));
		});

		// on add new step make the new added step active
		if (selectLastStep) {
			this.activeStepNumber = this.formSteps.length - 1;
		}
		this.formStepsArray.push(
			new FormGroup({
				title: new FormControl(step.title, [Validators.required]),
				sections: new FormArray([...sectionsGroups]),
			}),
		);
	}

	addNewSection(): void {
		this.formSectionArray.push(new FormGroup({ sectionTitle: new FormControl() }));
		this.formSteps[this.activeStepNumber].sections.push({ title: '', fields: [] });
	}

	stepClicked($event: { stepNumber: number }): void {
		this.activeStepNumber = $event.stepNumber;
	}

	openAdvancedRegistrationFormSettingsModal(): void {
		const modalReference = this.modalService.open(RegistrationFormSettingsModalComponent, { centered: true });
		modalReference.componentInstance.header = this.translateService.instant(
			'settings.form_builder.add_new_registration_form',
		);

		modalReference.componentInstance.advancedSettings = this.advancedSettings;
		modalReference.result.then(
			(advancedSettings: { arabic_name: string; icon: string; image: string; is_background: boolean }) => {
				this.advancedSettings = advancedSettings;
			},
			() => {},
		);
	}

	removeItemFromAvailableInputsList(key: string): void {
		const itemIndex = this.availableInputsList.findIndex((section: DynamicInput) => {
			return section.key === key;
		});

		if (itemIndex > -1) {
			this.availableInputsList.splice(itemIndex, 1);
		}
	}

	checkIfSameFieldAlreadyAdded(addedField: DynamicInput): boolean {
		return this.formSteps.every((step: RegistrationFormStep) => {
			return step.sections.every((section: RegistrationFormSection) => {
				return section.fields.every((field: DynamicInput) => {
					// if the added and already added fields are composites
					if (addedField.children?.length && field.children?.length) {
						return field.children.every((compositeField: DynamicInput) => {
							return addedField.children?.every((compositeAddedField: DynamicInput) => {
								// this to support old reg forms because already there defined typical keys
								if (addedField.pre_defined && field.pre_defined) {
									return true;
								}
								return compositeField.key !== compositeAddedField.key;
							});
						});
					}
					// if the added field is composite and already added fields not composite
					else if (addedField.children?.length && !field.children?.length) {
						return addedField.children.every((compositeAddedField: DynamicInput) => {
							return compositeAddedField.key !== field.key;
						});
					}
					// if  already added fields is a composite and if the added field not composite
					else if (field.children?.length && !addedField.children?.length) {
						return field.children.every((compositeField: DynamicInput) => {
							return addedField.key !== compositeField.key;
						});
					}
					return addedField.key !== field.key;
				});
			});
		});
	}

	onDropInFormTemplateSection($event: any): void {
		// prevent add city or university without country
		if (
			$event.event.data.dropdown_values_key === DROPDOWN_VALUES.CITIES ||
			$event.event.data.dropdown_values_key === DROPDOWN_VALUES.UNIVERSITIES
		) {
			let hasCountry = false;
			hasCountry = $event.list.some((field: DynamicInput) => {
				return field.dropdown_values_key === DROPDOWN_VALUES.COUNTRIES;
			});

			if (!hasCountry) {
				this.showAlertModal('settings.form_builder.cant_add_city_university_without_country');
				return;
			}
		}

		if ($event.event.data.dropdown_values_key && this.currentMoveType === this.moveTypes.EXTERNAL) {
			let alreadyThereSamDropDownKey = false;
			alreadyThereSamDropDownKey = $event.list.some((field: DynamicInput) => {
				return (
					field.dropdown_values_key === $event.event.data.dropdown_values_key &&
					field.dropdown_values_key === DROPDOWN_VALUES.COUNTRIES
				);
			});

			if (alreadyThereSamDropDownKey) {
				this.showAlertModal('settings.form_builder.already_there_field_with_same_dropdown_key');
				return;
			}
		}

		// prevent adding same field shared with composite
		if (this.currentMoveType === this.moveTypes.EXTERNAL) {
			// prevent add field already there
			const canAddField = this.checkIfSameFieldAlreadyAdded($event.event.data);

			if (!canAddField) {
				this.showAlertModal('fields_list.same_field_already_added');
				return;
			}
		}

		if ($event.list && $event.event.dropEffect === 'move') {
			this.addItemInDestinationArea($event);
			this.removeItemFromAvailableInputsList($event.event.data?.key);
		}

		this.updateMoveFieldType(this.moveTypes.EXTERNAL);
	}

	moveItem($event: any): void {
		if ($event.effect === 'move') {
			const index = $event.list.indexOf($event.item);
			$event.list.splice(index, 1);
		}
	}

	addItemInDestinationArea($event: any): void {
		let index = $event.event.index;
		if (typeof index === 'undefined') {
			index = $event.list?.length;
		}

		$event.list?.splice(index, 0, $event.event.data);
	}

	showAlertModal(text: string): void {
		const modal = this.modalService.open(ModalComponent, { centered: true });
		modal.componentInstance.type = 'alert';
		modal.componentInstance.body = this.translateService.instant(text);
	}

	moveSectionUp(index: number): void {
		const sectionToMove = this.formSteps[this.activeStepNumber].sections?.splice(index, 1);
		this.formSteps[this.activeStepNumber].sections?.splice(index - 1, 0, sectionToMove[0]);
		const currentGroup = this.formSectionArray.at(index);
		this.formSectionArray.removeAt(index);
		this.formSectionArray.insert(index - 1, currentGroup);
	}

	moveSectionDown(index: number): void {
		const sectionToMove = this.formSteps[this.activeStepNumber].sections?.splice(index, 1);
		this.formSteps[this.activeStepNumber].sections?.splice(index + 1, 0, sectionToMove[0]);
		const currentGroup = this.formSectionArray.at(index);
		this.formSectionArray.removeAt(index);
		this.formSectionArray.insert(index + 1, currentGroup);
	}

	sectionUpdated(event: any): void {
		this.formSteps[this.activeStepNumber].sections[event.sectionIndex] = { ...event.section };
		this.getAvailableInputsList(true);
	}
	prepareFields({ fields }: { fields: DynamicInput[] }): any[] {
		return fields.map(field => {
			if (field.type === COMPOSITE && Array.isArray(field.children)) {
				return {
					...field,
					children: field.children.map(child => ({
						...child,
						hint: child.hint ?? this.DEFAULT_HINT,
					})),
				};
			}
			return {
				...field,
				hint: field.hint ?? this.DEFAULT_HINT,
			};
		});
	}

	submitRegistrationForm(): void {
		this.mainRegistrationFormGroup?.get('formName')?.markAllAsTouched();
		scrollToFirstInvalidControl();

		// validate sections to have titles and at least each section one field
		const isSectionsFormValid = this.formSteps.every((step: RegistrationFormStep, stepIndex: number) => {
			return step.sections.every((section: RegistrationFormSection, index: number) => {
				return this.formStepsArray.value[stepIndex]?.sections?.[index]?.sectionTitle && section.fields.length;
			});
		});

		const isAllStepsContainsSections = this.formSteps.every((step: RegistrationFormStep, stepIndex: number) => {
			return step.sections.length && this.formStepsArray.value[stepIndex]?.title;
		});

		if (isSectionsFormValid && isAllStepsContainsSections && this.mainRegistrationFormGroup.value.formName) {
			this.isCreateBtnDisabled = true;
			const { description_en, description_ar } = this.mainRegistrationFormGroup.value;
			const formSchema: RegistrationForm = {
				_id: this.registrationFormId,
				name: this.mainRegistrationFormGroup.value.formName.trim(),
				icon: this.advancedSettings?.icon || '',
				image: this.advancedSettings?.image || '',
				is_background: this.advancedSettings?.is_background || false,
				category: this.mainRegistrationFormGroup.value.category,
				translations: {
					AR: {
						name: this.advancedSettings?.arabic_name || '',
					},
					EN: {
						name: this.mainRegistrationFormGroup.value.formName.trim(),
					},
				},
				steps: this.formSteps.map((step: RegistrationFormStep, stepIndex: number) => {
					return {
						order: stepIndex + 1,
						steps_count: this.formSteps.length,
						title: this.formStepsArray.value[stepIndex]?.title,
						sections: step.sections.map((section: RegistrationFormSection, index: number) => {
							return {
								title: this.formStepsArray.value[stepIndex]?.sections?.[index]?.sectionTitle,
								fields: this.prepareFields({ fields: section.fields }),
							};
						}),
					};
				}),
				...((description_en || description_ar) && {
					description: {
						description: description_en || description_ar || '',
						translations: {
							AR: description_ar || '',
							EN: description_en || '',
						},
					},
				}),
			};
			this.registrationFormId ? this.updateRegistrationForm(formSchema) : this.createRegistrationForm(formSchema);
		} else {
			if (!isSectionsFormValid) {
				this.toastService.show(
					this.translateService.instant(
						'settings.form_builder.please_make_sure_all_sections_have_titles_and_fields',
					),
					{
						classname: 'bg-danger text-light',
					},
				);
			} else if (!isAllStepsContainsSections) {
				this.toastService.show(
					this.translateService.instant(
						'settings.form_builder.please_make_sure_all_steps_contains_sections_and_titles',
					),
					{
						classname: 'bg-danger text-light',
					},
				);
			}

			if (!this.mainRegistrationFormGroup.value.formName) {
				this.toastService.show(
					this.translateService.instant('settings.form_builder.please_fill_registration_form_name'),
					{
						classname: 'bg-danger text-light',
					},
				);
			}
		}
	}

	createRegistrationForm(formSchema: RegistrationForm): void {
		this.registrationFormBuilderService.createRegistrationForm(formSchema).subscribe(
			() => {
				this.isCreateBtnDisabled = false;
				this.toastService.show(
					this.translateService.instant('settings.form_builder.new_registration_form_added_successfully'),
					{
						classname: 'bg-success text-light',
					},
				);

				setTimeout(() => {
					this.router.navigate(['/system-admin/form-builder/registration-form']);
				}, REDIRECT_AFTER_TIME);
			},
			() => {
				this.isCreateBtnDisabled = false;
			},
		);
	}

	updateRegistrationForm(formSchema: RegistrationForm): void {
		this.registrationFormBuilderService.updateRegistrationForm(formSchema).subscribe(
			() => {
				this.isCreateBtnDisabled = false;
				this.toastService.show(
					this.translateService.instant('settings.form_builder.registration_form_updated_successfully'),
					{
						classname: 'bg-success text-light',
					},
				);
				setTimeout(() => {
					this.router.navigate(['/system-admin/form-builder/registration-form']);
				}, REDIRECT_AFTER_TIME);
			},
			() => {
				this.isCreateBtnDisabled = false;
			},
		);
	}

	removeStep(index: number): void {
		const removeStepModalReference = this.modalService.open(ModalComponent, {
			ariaLabelledBy: 'modal-basic-title',
			centered: true,
		});
		removeStepModalReference.componentInstance.body = this.translateService.instant(
			'settings.form_builder.are_you_sure_want_to_delete_this_step',
		);
		removeStepModalReference.result
			.then(() => {
				this.formSteps.splice(index, 1);
				this.formSteps = this.formSteps.slice();
				this.formStepsArray.removeAt(index);
				this.getAvailableInputsList(true);
				this.activeStepNumber = 0;
				this.toastService.show(
					this.translateService.instant('settings.form_builder.step_deleted_successfully'),
					{
						classname: 'bg-success text-light',
					},
				);
			})
			.catch(() => {});
	}

	removeSection(index: number): void {
		const removeSectionModalReference = this.modalService.open(ModalComponent, {
			ariaLabelledBy: 'modal-basic-title',
			centered: true,
		});
		removeSectionModalReference.componentInstance.body = this.translateService.instant(
			'settings.form_builder.are_you_sure_want_to_delete_this_section',
		);
		removeSectionModalReference.result
			.then(() => {
				this.formSectionArray.removeAt(index);
				this.formSteps[this.activeStepNumber].sections.splice(index, 1);
				this.getAvailableInputsList(true);
				this.toastService.show(
					this.translateService.instant('settings.form_builder.section_deleted_successfully'),
					{
						classname: 'bg-success text-light',
					},
				);
			})
			.catch(() => {});
	}
}
