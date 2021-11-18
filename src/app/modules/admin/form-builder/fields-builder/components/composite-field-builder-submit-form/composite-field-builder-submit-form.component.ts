import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { INPUT_BUILDER_TYPES, TOAST_DEFAULT_DELAY } from '@shared/constants';
import { JobSeekerDynamicInput } from '@shared/models/job-seeker-dynamic-field.model';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ToastService } from '@shared/services/toast/toast.service';

@Component({
	selector: 'hyr-composite-field-builder-submit-form',
	templateUrl: './composite-field-builder-submit-form.component.html',
	styleUrls: ['./composite-field-builder-submit-form.component.scss'],
})
export class CompositeFieldBuilderSubmitFormComponent implements OnChanges {
	@Input() compositeFields: JobSeekerDynamicInput | undefined = {
		children: [],
		key: '',
		label: '',
		multiple: false,
		placeholder: '',
		pre_defined: false,
		type: '',
	};
	@Output() formSubmitted = new EventEmitter<any>();
	@Output() itemMoved = new EventEmitter<any>();
	@Output() itemDroppedInMainFormTemplate = new EventEmitter<any>();
	@Output() itemDroppedInFormTemplateSection = new EventEmitter<any>();
	@Output() showInputConfigModalClicked = new EventEmitter<any>();
	@Output() removeFieldClicked = new EventEmitter<any>();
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
	compositeFieldsChildren: JobSeekerDynamicInput[] = [];
	constructor(
		public modalService: NgbModal,
		public translateService: TranslateService,
		private toastService: ToastService,
	) {}

	ngOnChanges(): void {
		console.log(this.compositeFields);
		if (this.compositeFields) {
			this.compositeFieldsChildren = [...this.compositeFields.children];
			this.compositeFormGroup.patchValue({ compositeTitle: this.compositeFields.label });
		} else {
			this.compositeFormGroup.patchValue({ compositeTitle: '' });
			this.compositeFieldsChildren = [];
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

	onDropInFormTemplate($event: any): void {
		console.log($event);
		if ($event.list === undefined) {
			$event.list = [];
		}

		if ($event.list && ($event.event.dropEffect === 'copy' || $event.event.dropEffect === 'move')) {
			// prevent drop already added field when drag from available fields
			if (
				this.checkIfFieldAlreadyAddedToComposite($event.event?.data) &&
				this.currentMoveType === this.moveTypes.EXTERNAL
			) {
				this.showAlertModal('settings.form_builder.field_with_same_key_already_added');
			} else if ($event.event.data.children?.length) {
				this.showAlertModal('settings.form_builder.cant_add_composite_inside_composite');
			} else {
				this.addItemInDestinationArea($event);
			}
		}

		console.log(this.compositeFields);
	}

	checkIfFieldAlreadyAddedToComposite(droppedField: JobSeekerDynamicInput): boolean {
		if (this.compositeFieldsChildren) {
			return this.compositeFieldsChildren.some((inputField: JobSeekerDynamicInput) => {
				return inputField.key === droppedField.key;
			});
		}

		return false;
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
				this.compositeFieldsChildren.splice(index, 1);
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
}
