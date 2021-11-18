import { Component, OnInit } from '@angular/core';
import { FormBuilderDataService } from '../services/form-builder-data.service';
import { JobSeekerDynamicInput, JobSeekerDynamicModel } from '@shared/models/job-seeker-dynamic-field.model';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { TOAST_DEFAULT_DELAY } from '@shared/constants';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ToastService } from '@shared/services/toast/toast.service';
import { FormGroup } from '@angular/forms';
import { InputBuilderModalComponent } from '@shared/components/input-builder/input-builder-modal/input-builder-modal.component';
import { InputBuilderService } from '@shared/components/input-builder/input-builder.service';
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
	page = 1;
	totalDocs = 0;

	constructor(
		private formBuilderDataService: FormBuilderDataService,
		private modalService: NgbModal,
		public translateService: TranslateService,
		private toastService: ToastService,
		private inputBuilderService: InputBuilderService,
	) {}

	ngOnInit(): void {
		this.getAvailableInputsList();
	}

	getAvailableInputsList(page: number = 1): void {
		this.formBuilderDataService.getAvailableInputsList({ page }).subscribe((data: JobSeekerDynamicModel) => {
			this.totalDocs = data.totalDocs;
			this.availableInputsList = [...this.availableInputsList, ...data?.docs];
		});
	}

	loadMoreInputs(): void {
		this.getAvailableInputsList(++this.page);
	}

	createCustomSingleField($event: FormGroup): void {
		this.formBuilderDataService.addCustomField($event).subscribe((dynamicField: JobSeekerDynamicInput) => {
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

	createCompositeField($event: { formGroup: FormGroup; list: JobSeekerDynamicInput[] }): void {
		if ($event.formGroup.value.compositeTitle) {
			this.formBuilderDataService.addCompositeField($event).subscribe((dynamicField: JobSeekerDynamicInput) => {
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

	showInputConfigModal(): void {
		const inputConfigModalReference = this.modalService.open(InputBuilderModalComponent, {
			size: 'lg',
			centered: true,
			backdrop: 'static',
		});

		inputConfigModalReference.componentInstance.showValidations = true;
	}

	removeCustomField($event: { id: string; index: number }): void {
		const modalReference = this.modalService.open(ModalComponent, {
			ariaLabelledBy: 'modal-basic-title',
			centered: true,
		});
		modalReference.componentInstance.body = this.translateService.instant(
			'settings.form_builder.are_you_sure_want_to_delete_this_custom_field',
		);
		modalReference.result
			.then(() => {
				this.formBuilderDataService.removeCustomField($event.id).subscribe(() => {
					this.availableInputsList.splice($event.index, 1);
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
