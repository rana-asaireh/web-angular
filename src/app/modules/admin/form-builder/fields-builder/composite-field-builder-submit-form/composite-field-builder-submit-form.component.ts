import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { INPUT_BUILDER_TYPES, TOAST_DEFAULT_DELAY } from '@shared/constants';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ToastService } from '@shared/services/toast/toast.service';
import { FieldsBuilderService } from '../../services/fields-builder.service';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { JobSeekerDynamicField } from '@shared/models/job-seeker-dynamic-field.model';
import { scrollToFirstInvalidControl } from '@shared/utilities/scroll-to';

@Component({
	selector: 'hyr-composite-field-builder-submit-form',
	templateUrl: './composite-field-builder-submit-form.component.html',
	styleUrls: ['./composite-field-builder-submit-form.component.scss'],
})
export class CompositeFieldBuilderSubmitFormComponent implements OnInit {
	// TODO :: check if should remove
	// fieldsType = {
	// 	single: 'SINGLE',
	// 	composite: 'COMPOSITE',
	// };
	// createFieldTypeShown = this.fieldsType.single;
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
	moveTypes = {
		INTERNAL: 'internal',
		EXTERNAL: 'external',
	};
	currentMoveType = this.moveTypes.EXTERNAL;
	compositeFieldsChildren: DynamicInput = { label: '', type: '', children: [] };
	compositeFieldId = '';
	// selectedFieldDetails: DynamicInput | undefined = {
	// 	children: [],
	// 	key: '',
	// 	label: '',
	// 	multiple: false,
	// 	placeholder: '',
	// 	pre_defined: false,
	// 	type: '',
	// };

	constructor(
		private fieldsBuilderService: FieldsBuilderService,
		public modalService: NgbModal,
		public translateService: TranslateService,
		private toastService: ToastService,
		private activatedRoute: ActivatedRoute,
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

	// TODO hide already selected fields
	getAvailableInputsList(): void {
		this.fieldsBuilderService.getAvailableInputsList({ limit: 500 }).subscribe((data: JobSeekerDynamicField) => {
			this.availableInputsList = data?.docs;
		});
	}

	getFieldDetails(id: string): void {
		this.fieldsBuilderService.getFieldDetails(id).subscribe((fieldDetails: DynamicInput) => {
			console.log(fieldDetails);
			this.compositeFormGroup.patchValue({ compositeTitle: fieldDetails.label });
			this.compositeFieldsChildren = fieldDetails;
		});
	}

	submitCompositeForm(): void {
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
			this.fieldsBuilderService.addCompositeField($event).subscribe((dynamicField: DynamicInput) => {
				// $event.formGroup.reset();
				// this.selectedFieldDetails = undefined;
				this.availableInputsList.unshift(dynamicField);
				this.toastService.show(
					this.translateService.instant('settings.form_builder.new_composite_field_added_successfully'),
					{
						classname: 'bg-success text-light',
						delay: TOAST_DEFAULT_DELAY,
					},
				);
			});
		} else {
			scrollToFirstInvalidControl();
		}
	}

	updateCompositeField($event: { formGroup: FormGroup; list: DynamicInput[]; id: string | undefined }): void {
		if ($event.formGroup.value.compositeTitle) {
			this.fieldsBuilderService.updateCompositeField($event).subscribe(() => {
				// $event.formGroup.reset();
				// this.selectedFieldDetails = undefined;

				// TODO :: reflect the update to UI
				this.toastService.show(
					this.translateService.instant('settings.form_builder.field_updated_successfully'),
					{
						classname: 'bg-success text-light',
						delay: TOAST_DEFAULT_DELAY,
					},
				);
			});
		} else {
			scrollToFirstInvalidControl();
		}
	}

	updateMoveFieldType(moveType: string): void {
		this.currentMoveType = moveType;
	}

	moveItem($event: any): void {
		console.log('move', $event);
		if ($event.effect === 'move') {
			const index = $event.list.indexOf($event.item);
			$event.list.splice(index, 1);
		}
	}

	// TODO :: hide composite from right list
	onDropInFormTemplate($event: any): void {
		console.log($event);
		if ($event.list === undefined) {
			$event.list = [];
		}

		if ($event.list && ($event.event.dropEffect === 'copy' || $event.event.dropEffect === 'move')) {
			// prevent drop already added field when drag from available fields
			if ($event.event.data.children?.length) {
				this.showAlertModal('settings.form_builder.cant_add_composite_inside_composite');
			} else {
				this.addItemInDestinationArea($event);
			}
		}
	}

	// checkIfFieldAlreadyAddedToComposite(droppedField: DynamicInput): boolean {
	//     if (this.compositeFieldsChildren) {
	//         return this.compositeFieldsChildren.children.some((inputField: DynamicInput) => {
	//             return inputField.key === droppedField.key;
	//         });
	//     }
	//
	//     return false;
	// }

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

	removeFieldFromComposite(index: number): void {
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
				this.toastService.show(
					this.translateService.instant('settings.form_builder.field_deleted_successfully'),
					{
						classname: 'bg-success text-light',
						delay: TOAST_DEFAULT_DELAY,
					},
				);
			})
			.catch(() => {});
	}
	// editField($event: { item: DynamicInput; index: number }): void {
	// 	// determine which form to show [composite, single]
	// 	this.createFieldTypeShown = $event.item.children?.length ? this.fieldsType.composite : this.fieldsType.single;
	// 	if ($event.item._id) {
	// 		this.getFieldDetails($event.item._id);
	// 	}
	// }
}
