import { Component, OnInit } from '@angular/core';
import { FieldsBuilderService } from '../services/fields-builder.service';
import { JobSeekerDynamicInput, JobSeekerDynamicModel } from '@shared/models/job-seeker-dynamic-field.model';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { TOAST_DEFAULT_DELAY } from '@shared/constants';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ToastService } from '@shared/services/toast/toast.service';
import { FormGroup } from '@angular/forms';
import { InputBuilderModalComponent } from '@shared/components/input-builder/input-builder-modal/input-builder-modal.component';
import { scrollToFirstInvalidControl } from '@shared/utilities/scroll-to';

@Component({
	selector: 'hyr-fields-builder',
	templateUrl: './fields-builder.component.html',
	styleUrls: ['./fields-builder.component.scss'],
})
export class FieldsBuilderComponent implements OnInit {
	fieldsType = {
		single: 'SINGLE',
		composite: 'COMPOSITE',
	};
	createFieldTypeShown = this.fieldsType.single;
	availableInputsList: JobSeekerDynamicInput[] = [];
	selectedFieldDetails: JobSeekerDynamicInput | undefined = {
		children: [],
		key: '',
		label: '',
		multiple: false,
		placeholder: '',
		pre_defined: false,
		type: '',
	};

	constructor(
		private fieldsBuilderService: FieldsBuilderService,
		private modalService: NgbModal,
		public translateService: TranslateService,
		private toastService: ToastService,
	) {}

	ngOnInit(): void {
		this.getAvailableInputsList();
	}

	getAvailableInputsList(): void {
		this.fieldsBuilderService.getAvailableInputsList().subscribe((data: JobSeekerDynamicModel) => {
			this.availableInputsList = [...this.availableInputsList, ...data?.docs];
		});
	}

	createCustomSingleField($event: FormGroup): void {
		console.log($event);
		this.fieldsBuilderService.addCustomField($event).subscribe((dynamicField: JobSeekerDynamicInput) => {
			this.availableInputsList.unshift(dynamicField);
			$event.reset();
			this.toastService.show(
				this.translateService.instant('settings.form_builder.new_custom_field_added_successfully'),
				{
					classname: 'bg-success text-light',
					delay: TOAST_DEFAULT_DELAY,
				},
			);
		});
	}

	submitCompositeForm($event: { formGroup: FormGroup; list: JobSeekerDynamicInput[]; id: string | undefined }): void {
		if ($event.id) {
			this.updateCompositeField($event);
		} else {
			this.createCompositeField($event);
		}
	}

	createCompositeField($event: {
		formGroup: FormGroup;
		list: JobSeekerDynamicInput[];
		id: string | undefined;
	}): void {
		if ($event.formGroup.value.compositeTitle) {
			this.fieldsBuilderService.addCompositeField($event).subscribe((dynamicField: JobSeekerDynamicInput) => {
				$event.formGroup.reset();
				this.selectedFieldDetails = undefined;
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

	updateCompositeField($event: {
		formGroup: FormGroup;
		list: JobSeekerDynamicInput[];
		id: string | undefined;
	}): void {
		if ($event.formGroup.value.compositeTitle) {
			this.fieldsBuilderService.updateCompositeField($event).subscribe(() => {
				$event.formGroup.reset();
				this.selectedFieldDetails = undefined;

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

	showInputConfigModal(): void {
		const inputConfigModalReference = this.modalService.open(InputBuilderModalComponent, {
			size: 'lg',
			centered: true,
			backdrop: 'static',
		});

		inputConfigModalReference.componentInstance.showValidations = true;
	}

	getFieldDetails(id: string): void {
		this.fieldsBuilderService.getFieldDetails(id).subscribe((fieldDetails: JobSeekerDynamicInput) => {
			console.log(fieldDetails);
			this.selectedFieldDetails = fieldDetails;
		});
	}

	editField($event: { item: JobSeekerDynamicInput; index: number }): void {
		// determine which form to show [composite, single]
		this.createFieldTypeShown = $event.item.children?.length ? this.fieldsType.composite : this.fieldsType.single;
		if ($event.item._id) {
			this.getFieldDetails($event.item._id);
		}
	}

	removeCustomField($event: { formGroup: FormGroup; id: string; index: number }): void {
		const modalReference = this.modalService.open(ModalComponent, {
			ariaLabelledBy: 'modal-basic-title',
			centered: true,
		});
		modalReference.componentInstance.body = this.translateService.instant(
			'settings.form_builder.are_you_sure_want_to_delete_this_custom_field',
		);
		modalReference.result
			.then(() => {
				this.fieldsBuilderService.removeCustomField($event.id).subscribe(() => {
					this.availableInputsList.splice($event.index, 1);
					this.selectedFieldDetails = undefined;
					this.toastService.show(
						this.translateService.instant('settings.form_builder.field_deleted_successfully'),
						{
							classname: 'bg-success text-light',
							delay: TOAST_DEFAULT_DELAY,
						},
					);
				});
			})
			.catch(() => {});
	}
}
