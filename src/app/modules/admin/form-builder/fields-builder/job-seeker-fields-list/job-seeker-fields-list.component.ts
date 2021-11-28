import { Component, OnInit } from '@angular/core';
import { Pagination } from '@shared/models/pagination.model';
import { ADMIN_ROLES, getPaginationInitials, INPUT_BUILDER_TYPES, TOAST_DEFAULT_DELAY } from '@shared/constants';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ToastService } from '@shared/services/toast/toast.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { FieldsBuilderService } from '../../services/fields-builder.service';
import { JobSeekerDynamicField } from '@shared/models/job-seeker-dynamic-field.model';
import { FilterStatusOptions } from '@shared/models/user.model';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { Router } from '@angular/router';
import { InputBuilderModalComponent } from '@shared/components/input-builder/input-builder-modal/input-builder-modal.component';
import { FormGroup } from '@angular/forms';

@Component({
	selector: 'hyr-job-seeker-fields-list',
	templateUrl: './job-seeker-fields-list.component.html',
	styleUrls: ['./job-seeker-fields-list.component.scss'],
})
export class JobSeekerFieldsListComponent implements OnInit {
	canCreate = false;
	canUpdate = false;
	canDelete = false;
	filterStatus: FilterStatusOptions = FilterStatusOptions.ACTIVE;
	pagination: Pagination = getPaginationInitials();
	jobSeekerFieldsList!: JobSeekerDynamicField;

	constructor(
		private fieldsBuilderService: FieldsBuilderService,
		private modalService: NgbModal,
		private translateService: TranslateService,
		private toastService: ToastService,
		private currentUserService: CurrentUserService,
		private router: Router,
	) {}

	ngOnInit(): void {
		this.initRoles();
		this.getJobSeekerFieldsList();
	}

	initRoles(): void {
		// TODO:: update the permissions to field per
		this.canCreate = this.currentUserService.hasPermission(ADMIN_ROLES.SLA_REMINDER_CREATE);
		this.canUpdate = this.currentUserService.hasPermission(ADMIN_ROLES.SLA_REMINDER_UPDATE);
		this.canDelete = this.currentUserService.hasPermission(ADMIN_ROLES.SLA_REMINDER_DELETE);
	}

	getJobSeekerFieldsList(
		$event: { page?: number; limit?: number; query?: string; filter?: FilterStatusOptions } = {
			page: 1,
			limit: 10,
			query: '',
			filter: this.filterStatus,
		},
	): void {
		console.log($event);
		this.fieldsBuilderService.getAvailableInputsList($event).subscribe((data: JobSeekerDynamicField) => {
			this.jobSeekerFieldsList = data;
			this.setPagination(this.pagination.page, data.totalDocs, data.limit);
		});
	}

	submitSearch($event: { query: string; filter: FilterStatusOptions }): void {
		console.log($event);
		this.filterStatus = $event.filter;
		this.getJobSeekerFieldsList($event);
	}

	editFieldClicked(field: DynamicInput): void {
		console.log(field);
		// if composite
		if (field.children?.length) {
			this.router.navigate([`admin/form-builder/fields-builder/update/${field._id}`]);
		} else {
			this.showInputConfigModal(field);
		}
	}

	showInputConfigModal(field: DynamicInput): void {
		const inputConfigModalReference = this.modalService.open(InputBuilderModalComponent, {
			size: 'lg',
			centered: true,
			backdrop: 'static',
		});
		inputConfigModalReference.componentInstance.inputData = field;
		inputConfigModalReference.componentInstance.showValidations = true;
		inputConfigModalReference.componentInstance.availableInputTypes = Object.values(INPUT_BUILDER_TYPES).map(
			(inputType: string) => {
				return inputType;
			},
		);
		inputConfigModalReference.result.then(
			(result: { value: FormGroup; action: string }) => {
				console.log({ field, ...result.value });
				console.log(result);
				console.log(field);
				switch (result.action) {
					case 'create':
						this.createCustomSingleField({ formGroup: result.value, field });
						break;
					case 'update':
						this.updateSingleField({ formGroup: result.value, field });
						break;
				}
			},
			() => {},
		);
	}

	// getFieldDetails(id: string): void {
	//     this.fieldsBuilderService.getFieldDetails(id).subscribe((fieldDetails: DynamicInput) => {
	//         console.log(fieldDetails);
	//         this.selectedFieldDetails = fieldDetails;
	//     });
	// }

	createCustomSingleField($event: { formGroup: FormGroup; field: DynamicInput }): void {
		console.log($event);
		this.fieldsBuilderService.addCustomField($event).subscribe(() => {
			this.getJobSeekerFieldsList();
			this.toastService.show(
				this.translateService.instant('settings.form_builder.new_custom_field_added_successfully'),
				{
					classname: 'bg-success text-light',
					delay: TOAST_DEFAULT_DELAY,
				},
			);
		});
	}

	// TODO:: important ON submit update should prevent key changing
	updateSingleField($event: { formGroup: FormGroup; field: DynamicInput }): void {
		console.log($event);
		this.fieldsBuilderService.updateSingleField($event).subscribe(() => {
			this.getJobSeekerFieldsList();
			this.toastService.show(
				this.translateService.instant('settings.form_builder.single_field_added_successfully'),
				{
					classname: 'bg-success text-light',
					delay: TOAST_DEFAULT_DELAY,
				},
			);
		});
	}

	deleteOrRestoreCustomField(field: DynamicInput): void {
		const modalReference = this.modalService.open(ModalComponent, {
			ariaLabelledBy: 'modal-basic-title',
			centered: true,
		});
		modalReference.componentInstance.body = this.translateService.instant(
			field.deleted
				? 'settings.form_builder.are_you_sure_want_to_restore_this_custom_field'
				: 'settings.form_builder.are_you_sure_want_to_delete_this_custom_field',
		);
		modalReference.result
			.then(() => {
				this.fieldsBuilderService.deleteCustomField(field).subscribe(() => {
					this.getJobSeekerFieldsList({ filter: this.filterStatus });
					this.toastService.show(
						this.translateService.instant(
							field.deleted
								? 'settings.form_builder.field_restored_successfully'
								: 'settings.form_builder.field_deleted_successfully',
						),
						{
							classname: 'bg-success text-light',
							delay: TOAST_DEFAULT_DELAY,
						},
					);
				});
			})
			.catch(() => {});
	}

	setPagination(page: number, collectionSize: number, pageSize: number): void {
		this.pagination.page = page;
		this.pagination.collectionSize = collectionSize;
		this.pagination.pageSize = pageSize;
	}

	changePage(event: any): void {
		this.setPagination(event, this.pagination.collectionSize, this.pagination.pageSize);
		this.getJobSeekerFieldsList({ page: this.pagination.page, filter: this.filterStatus });
	}
}
