import { Component, OnInit } from '@angular/core';
import { Pagination } from '@shared/models/pagination.model';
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
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { Location } from '@angular/common';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { getPaginationInitials, TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { INPUT_BUILDER_INPUTS_ICONS, INPUT_BUILDER_TYPES } from '@shared/constants/inputs';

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
	searchQuery = '';
	pagination: Pagination = getPaginationInitials();
	jobSeekerFieldsList!: JobSeekerDynamicField;
	icons = INPUT_BUILDER_INPUTS_ICONS;
	noResultsFound = false;
	isDynamicRegistrationForm = false;

	constructor(
		private fieldsBuilderService: FieldsBuilderService,
		private modalService: NgbModal,
		private translateService: TranslateService,
		private toastService: ToastService,
		private currentUserService: CurrentUserService,
		private router: Router,
		private websiteSettingsService: WebsiteSettingsService,
		private location: Location,
	) {}

	ngOnInit(): void {
		this.initRoles();
		this.getJobSeekerFieldsList();
		this.websiteSettingsService.getWebsiteSettings().subscribe(websiteSettings => {
			this.isDynamicRegistrationForm = !!websiteSettings.dynamic_registration_form;
			if (!websiteSettings.dynamic_registration_form) {
				this.location.back();
			}
		});
	}

	initRoles(): void {
		this.canCreate = this.currentUserService.hasPermission(ADMIN_ROLES.REGISTRATION_FORM_FIELD_CREATE);
		this.canUpdate = this.currentUserService.hasPermission(ADMIN_ROLES.REGISTRATION_FORM_FIELD_UPDATE);
		this.canDelete = this.currentUserService.hasPermission(ADMIN_ROLES.REGISTRATION_FORM_FIELD_DELETE);
	}

	getJobSeekerFieldsList(
		$event: { page?: number; limit?: number; query?: string; filter?: FilterStatusOptions } = {
			page: 1,
			limit: 10,
			query: '',
			filter: this.filterStatus,
		},
	): void {
		this.fieldsBuilderService.getAvailableInputsList($event).subscribe((data: JobSeekerDynamicField) => {
			this.jobSeekerFieldsList = data;
			this.noResultsFound = !data.docs.length;
			this.pagination.page = !isNaN($event.page as number) ? ($event.page as number) : 1;
			this.setPagination(this.pagination.page, data.totalDocs, data.limit);
		});
	}

	submitSearch($event: { query: string; filter: FilterStatusOptions }): void {
		this.filterStatus = $event.filter;
		this.searchQuery = $event.query;
		this.getJobSeekerFieldsList($event);
	}

	editFieldClicked(field: DynamicInput): void {
		// if composite
		if (field.children?.length) {
			this.router.navigate([`admin/form-builder/fields-builder/update/${field._id}`]);
		} else {
			this.showInputConfigModal(field);
		}
	}

	showInputConfigModal(field: DynamicInput | null = null): void {
		const inputConfigModalReference = this.modalService.open(InputBuilderModalComponent, {
			size: 'lg',
			centered: true,
			backdrop: 'static',
		});
		if (field) {
			inputConfigModalReference.componentInstance.hideMainFields = field.pre_defined;
			inputConfigModalReference.componentInstance.inputData = field;
		}

		if (!field?.pre_defined) {
			inputConfigModalReference.componentInstance.showFilterConfig = true;
		}

		inputConfigModalReference.componentInstance.showValidations = true;
		inputConfigModalReference.componentInstance.showWithBar = true;
		inputConfigModalReference.componentInstance.showWithComment = false;
		inputConfigModalReference.componentInstance.availableInputTypes = Object.values(INPUT_BUILDER_TYPES).map(
			(inputType: string) => {
				return inputType;
			},
		);
		inputConfigModalReference.result.then(
			(result: { value: FormGroup; action: string }) => {
				switch (result.action) {
					case 'create':
						this.createCustomSingleField(result.value);
						break;
					case 'update':
						this.updateSingleField({ formGroup: result.value, field: field as DynamicInput });
						break;
				}
			},
			() => {},
		);
	}

	createCustomSingleField($event: FormGroup): void {
		this.fieldsBuilderService.addCustomField($event).subscribe((data: DynamicInput) => {
			this.translateService.setTranslation(
				this.translateService.currentLang,
				{ fields_list: { [data.label]: data.label } },
				true,
			);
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

	updateSingleField($event: { formGroup: FormGroup; field: DynamicInput }): void {
		this.fieldsBuilderService.updateSingleField($event).subscribe((data: DynamicInput) => {
			this.translateService.setTranslation(
				this.translateService.currentLang,
				{ fields_list: { [data.label]: data.label } },
				true,
			);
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
					this.getJobSeekerFieldsList({ page: 1, filter: this.filterStatus });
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
		this.getJobSeekerFieldsList({ page: this.pagination.page, filter: this.filterStatus, query: this.searchQuery });
	}
}
