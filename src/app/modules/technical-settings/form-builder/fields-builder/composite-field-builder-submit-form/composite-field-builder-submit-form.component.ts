import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ToastService } from '@shared/services/toast/toast.service';
import { FieldsBuilderService } from '../../services/fields-builder.service';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { JobSeekerDynamicField } from '@shared/models/job-seeker-dynamic-field.model';
import { scrollToFirstInvalidControl } from '@shared/utilities/scroll-to';
import { InputBuilderModalComponent } from '@shared/components/input-builder/input-builder-modal/input-builder-modal.component';
import { REDIRECT_AFTER_TIME } from '@shared/constants/general';
import { DROPDOWN_VALUES, INPUT_BUILDER_TYPES } from '@shared/constants/inputs';

@Component({
	selector: 'hyr-composite-field-builder-submit-form',
	templateUrl: './composite-field-builder-submit-form.component.html',
	styleUrls: ['./composite-field-builder-submit-form.component.scss'],
})
export class CompositeFieldBuilderSubmitFormComponent implements OnInit {
	// prevent delete country in reg form builder or compo if there is university
	availableInputsList: DynamicInput[] = [];
	compositeFormGroup: FormGroup = new FormGroup({});
	compositeTitle: DynamicInput = {
		key: 'compositeTitle',
		label: '',
		placeholder: 'settings.form_builder.composite_title',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: {
			exists: true,
		},
		config: {
			hideTopLabel: true,
			focus: true,
		},
	};
	flatField: undefined | DynamicInput = undefined;
	moveTypes = {
		INTERNAL: 'internal',
		EXTERNAL: 'external',
	};
	currentMoveType = this.moveTypes.EXTERNAL;
	compositeFieldsChildren: DynamicInput = { key: '', label: '', type: '', children: [] };
	compositeFieldId = '';
	isButtonDisabled = false;
	INPUT_BUILDER_TYPES = INPUT_BUILDER_TYPES;

	constructor(
		private fieldsBuilderService: FieldsBuilderService,
		public modalService: NgbModal,
		public translateService: TranslateService,
		private toastService: ToastService,
		private activatedRoute: ActivatedRoute,
		private router: Router,
	) {}

	ngOnInit(): void {
		this.getAvailableInputsList();
		this.activatedRoute.paramMap.subscribe((params: ParamMap) => {
			this.compositeFieldId = params.get('id') as string;
			if (this.compositeFieldId) {
				this.getFieldDetails(this.compositeFieldId);
			}
		});
	}

	getAvailableInputsList(removeAlreadySelectedFields = false): void {
		this.fieldsBuilderService.getAvailableInputsList({ limit: 500 }).subscribe((data: JobSeekerDynamicField) => {
			this.availableInputsList = data?.docs;
			if (removeAlreadySelectedFields) {
				// remove field from fields list if already selected
				this.compositeFieldsChildren.children?.forEach((field: DynamicInput) => {
					this.removeItemFromAvailableInputsList(field.key as string);
				});
			}
		});
	}

	initFlatField(isFlatField: boolean = false): void {
		this.flatField = {
			key: 'flat_field',
			label: 'settings.form_builder.flat_field',
			validations: {
				exists: true,
			},
			type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
			value: isFlatField,
			config: {
				labelClasses: 'font-weight-bold mx-1',
				hideTopLabel: true,
				isSwitch: true,
				switchSize: 'sm',
			},
		};
	}

	getFieldDetails(id: string): void {
		this.fieldsBuilderService.getFieldDetails(id).subscribe((fieldDetails: DynamicInput) => {
			this.compositeFormGroup.patchValue({ compositeTitle: fieldDetails.label });
			this.initFlatField(fieldDetails.flat_field);
			this.compositeFieldsChildren = fieldDetails;
			// remove field from fields list if already selected
			fieldDetails.children?.forEach((field: DynamicInput) => {
				this.removeItemFromAvailableInputsList(field.key as string);
			});
		});
	}

	removeItemFromAvailableInputsList(key: string): void {
		const itemIndex = this.availableInputsList.findIndex((field: DynamicInput) => {
			return field.key === key;
		});

		if (itemIndex > -1) {
			this.availableInputsList.splice(itemIndex, 1);
		}
	}

	submitCompositeForm(): void {
		this.isButtonDisabled = true;
		this.compositeFormGroup.value.flat_field = !!this.compositeFormGroup.value.flat_field;

		if (this.compositeFieldId) {
			this.updateCompositeField({
				id: this.compositeFieldId,
				list: this.compositeFieldsChildren.children ? this.compositeFieldsChildren.children : [],
				formGroup: this.compositeFormGroup,
			});
		} else {
			this.createCompositeField({
				id: this.compositeFieldId,
				list: this.compositeFieldsChildren.children ? this.compositeFieldsChildren.children : [],
				formGroup: this.compositeFormGroup,
			});
		}
	}

	createCompositeField($event: { formGroup: FormGroup; list: DynamicInput[]; id: string | undefined }): void {
		if ($event.formGroup.value.compositeTitle) {
			this.fieldsBuilderService.refreshTranslations({ label: $event.formGroup.value.compositeTitle });
			this.fieldsBuilderService.addCompositeField($event).subscribe(
				() => {
					this.toastService.show(
						this.translateService.instant('settings.form_builder.new_composite_field_added_successfully'),
						{
							classname: 'bg-success text-light',
						},
					);
					setTimeout(() => {
						this.router.navigate(['/system-admin/form-builder/fields-builder']);
					}, REDIRECT_AFTER_TIME);
				},
				() => {
					this.isButtonDisabled = false;
				},
			);
		} else {
			this.isButtonDisabled = false;
			scrollToFirstInvalidControl();
		}
	}

	updateCompositeField($event: { formGroup: FormGroup; list: DynamicInput[]; id: string | undefined }): void {
		if ($event.formGroup.value.compositeTitle) {
			this.fieldsBuilderService.refreshTranslations({ label: $event.formGroup.value.compositeTitle });
			this.fieldsBuilderService.updateCompositeField($event).subscribe(
				() => {
					this.toastService.show(
						this.translateService.instant('settings.form_builder.field_updated_successfully'),
						{
							classname: 'bg-success text-light',
						},
					);
					setTimeout(() => {
						this.router.navigate(['/system-admin/form-builder/fields-builder']);
					}, REDIRECT_AFTER_TIME);
				},
				() => {
					this.isButtonDisabled = false;
				},
			);
		} else {
			this.isButtonDisabled = false;
			scrollToFirstInvalidControl();
		}
	}

	updateMoveFieldType(moveType: string): void {
		this.currentMoveType = moveType;
	}

	moveItem($event: any): void {
		if ($event.effect === 'move') {
			const index = $event.list.indexOf($event.item);
			$event.list.splice(index, 1);
		}
	}

	onDropInFormTemplate($event: any): void {
		if ($event.list === undefined) {
			$event.list = [];
		}

		this.initFlatField();

		// prevent add city without country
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

		if ($event.list && ($event.event.dropEffect === 'copy' || $event.event.dropEffect === 'move')) {
			// prevent drop already added field when drag from available fields
			if ($event.event.data.children?.length) {
				this.showAlertModal('settings.form_builder.cant_add_composite_inside_composite');
			} else {
				this.removeItemFromAvailableInputsList($event.event.data?.key);
				this.addItemInDestinationArea($event);
			}
		}

		this.updateMoveFieldType(this.moveTypes.EXTERNAL);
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

	showInputConfigModal(field: DynamicInput, fieldIndex: number): void {
		const inputConfigModalReference = this.modalService.open(InputBuilderModalComponent, {
			centered: true,
		});
		const clonedField = JSON.parse(JSON.stringify(field));
		inputConfigModalReference.componentInstance.inputData = field;
		inputConfigModalReference.componentInstance.showValidations = !field.pre_defined;
		inputConfigModalReference.componentInstance.showWithComment = false;
		inputConfigModalReference.componentInstance.showWithBar = true;
		inputConfigModalReference.componentInstance.disableOnEdit = true;
		inputConfigModalReference.componentInstance.showPrefix = true;
		inputConfigModalReference.componentInstance.showNumberOfCharacters = true;
		inputConfigModalReference.componentInstance.showIsSensitiveDataCheckbox = true;
		inputConfigModalReference.componentInstance.hideMainFields = field.pre_defined;
		inputConfigModalReference.componentInstance.availableInputTypes = Object.values(INPUT_BUILDER_TYPES)
			.map((inputType: string) => {
				return inputType;
			})
			.filter(value => value !== INPUT_BUILDER_TYPES.TIME_PICKER);

		inputConfigModalReference.result.then(
			(data: DynamicInput) => {
				if (this.compositeFieldsChildren.children) {
					this.compositeFieldsChildren.children[fieldIndex] = field.pre_defined
						? { ...clonedField, is_sensitive_data: data?.value?.is_sensitive_data }
						: data.value;
				}
			},
			() => {},
		);
	}

	removeFieldFromComposite(index: number): void {
		// prevent delete country when have city or university
		if (
			this.compositeFieldsChildren?.children?.[index] &&
			this.compositeFieldsChildren.children[index].dropdown_values_key === DROPDOWN_VALUES.COUNTRIES
		) {
			let hasCityORUniversity = false;
			hasCityORUniversity = this.compositeFieldsChildren?.children.some((field: DynamicInput) => {
				return (
					field.dropdown_values_key === DROPDOWN_VALUES.CITIES ||
					field.dropdown_values_key === DROPDOWN_VALUES.UNIVERSITIES
				);
			});

			if (hasCityORUniversity) {
				this.showAlertModal('settings.form_builder.cant_delete_country_when_have_city_university');
				return;
			}
		}

		const removeCompositeFieldModalReference = this.modalService.open(ModalComponent, {
			ariaLabelledBy: 'modal-basic-title',
			centered: true,
		});
		removeCompositeFieldModalReference.componentInstance.body = this.translateService.instant(
			'settings.form_builder.are_you_sure_want_to_delete_this_field',
		);
		removeCompositeFieldModalReference.result
			.then(() => {
				this.compositeFieldsChildren?.children?.splice(index, 1);
				this.getAvailableInputsList(true);
				this.toastService.show(
					this.translateService.instant('settings.form_builder.field_deleted_successfully'),
					{
						classname: 'bg-success text-light',
					},
				);
			})
			.catch(() => {});
	}
}
