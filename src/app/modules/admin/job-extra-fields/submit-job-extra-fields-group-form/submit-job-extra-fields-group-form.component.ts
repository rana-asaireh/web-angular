import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { JobExtraFieldsService } from '../service/job-extra-fields.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { JobExtraFieldInput, JobExtraFields } from '@shared/models/job-extra-fields.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { JobExtraInputFieldModalComponent } from './job-extra-input-field-modal/job-extra-input-field-modal.component';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { INPUT_ACTION, TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { PaginationService } from '@shared/components/pagination/pagination.service';
import { FilterStatusOptions } from '@shared/models/user.model';
@Component({
	selector: 'hyr-submit-job-extra-fields-group-form',
	templateUrl: './submit-job-extra-fields-group-form.component.html',
	styleUrls: ['./submit-job-extra-fields-group-form.component.scss'],
})
export class SubmitJobExtraFieldsGroupFormComponent implements OnInit {
	formGroup: FormGroup = new FormGroup({});
	searchFormGroup: FormGroup = new FormGroup({});
	inputBuilderModalReference: NgbModalRef | null = null;
	extraFieldsList: JobExtraFieldInput[] = [];
	canCreate = false;
	canUpdate = false;
	canDelete = false;
	INPUT_ACTION = INPUT_ACTION;
	action = '';
	extraFieldChanges = false;
	dismissChanges = false;
	deleteAllExtraFields = false;
	submitChangesClicked = false;
	/* showWarningMsg Set when the first version of the extra fields array is not equal to the current
	extra fields array (there are some modifications to the array)*/
	showWarningMsg = false;

	searchQuery: { [param: string]: string | number } = {
		filter: FilterStatusOptions.ACTIVE,
	};
	constructor(
		private jobExtraFieldsService: JobExtraFieldsService,
		private modalService: NgbModal,
		private toastService: ToastService,
		private translateService: TranslateService,
		private currentUserService: CurrentUserService,
		private route: ActivatedRoute,
		public paginationService: PaginationService,
	) {}

	ngOnInit(): void {
		this.initRoles();
		this.route.queryParamMap.subscribe((params: ParamMap) => {
			// read selected filter or search query from url if exist
			const queryParams = this.route.snapshot.queryParams;
			this.searchQuery = {
				...queryParams,
			};
			this.paginationService.pagination.page = +(params.get('page') || '1');
			this.getJobExtraFieldsGroupsList();
		});
	}

	getJobExtraFieldsGroupsList(): void {
		this.jobExtraFieldsService
			.getAll({
				page: this.paginationService.pagination.page,
				name: this.searchQuery.query || '',
				status: this.searchQuery.filter || FilterStatusOptions.ACTIVE,
				limit: 12
			})
			.subscribe((data: JobExtraFields) => {
				this.extraFieldsList = data.docs;
				this.paginationService.setPagination(data.page, data.totalDocs, data.limit);
			});
	}

	initRoles(): void {
		this.canCreate = this.currentUserService.hasPermission(ADMIN_ROLES.JOB_EXTRA_FIELDS_CREATE);
		this.canUpdate = this.currentUserService.hasPermission(ADMIN_ROLES.JOB_EXTRA_FIELDS_UPDATE);
		this.canDelete = this.currentUserService.hasPermission(ADMIN_ROLES.JOB_EXTRA_FIELDS_DELETE);
	}

	showExtraFieldsBuilderModal(input: JobExtraFieldInput | null = null): void {
		this.inputBuilderModalReference = this.modalService.open(JobExtraInputFieldModalComponent, {
			size: 'lg',
			centered: true,
			backdrop: 'static',
		});

		this.inputBuilderModalReference.componentInstance.action = input
			? this.INPUT_ACTION.UPDATE
			: this.INPUT_ACTION.CREATE;
		this.inputBuilderModalReference.componentInstance.inputData = input;
		this.inputBuilderModalReference.componentInstance.showValidations = true;

		this.inputBuilderModalReference.result.then(
			(modalData: { value: JobExtraFieldInput; action: string }) => {
				if (modalData.value.type === INPUT_BUILDER_TYPES.SINGLE_CHOICES) {
					modalData.value.config = {
						...modalData.value.config,
						hideTopLabel: false,
					};
				}
				if (modalData.value.type === INPUT_BUILDER_TYPES.FREE_TEXT) {
					modalData.value.config = {
						...modalData.value.config,
						disableResize: true,
					};
				}
				if (modalData.action === this.INPUT_ACTION.UPDATE && input) {
					this.jobExtraFieldsService.update(modalData.value, input._id || '').subscribe(() => {
						this.getJobExtraFieldsGroupsList();
						this.toastService.show(
							this.translateService.instant('settings.extra_fields.extra_field_updated_successfully'),
							{
								classname: 'bg-success text-light',
								delay: TOAST_DEFAULT_DELAY,
							},
						);
					});
				} else {
					// on add new
					const fieldExists = this.extraFieldsList.find(field => field.label === modalData.value.label);
					if (fieldExists) {
						this.toastService.show(this.translateService.instant('settings.extra_fields.cant_add_field'), {
							classname: 'bg-danger text-light',
							delay: TOAST_DEFAULT_DELAY,
						});
						return;
					}

					this.jobExtraFieldsService.create(modalData.value).subscribe(() => {
						this.getJobExtraFieldsGroupsList();
						this.toastService.show(
							this.translateService.instant('settings.extra_fields.extra_field_added_successfully'),
							{
								classname: 'bg-success text-light',
								delay: TOAST_DEFAULT_DELAY,
							},
						);
					});
				}
				this.deleteAllExtraFields = false;
				this.submitChangesClicked = false;
			},

			() => {},
		);
	}

	deleteField(input: JobExtraFieldInput): void {
		const modal = this.modalService.open(ModalComponent, { centered: true });
		modal.componentInstance.body = this.translateService.instant(
			'settings.extra_fields.are_you_sure_want_to_remove_field',
		);

		modal.result
			.then(result => {
				if (result) {
					this.jobExtraFieldsService.delete(input._id || '', input.deleted).subscribe(() => {
						this.toastService.show(
							this.translateService.instant('settings.extra_fields.field_deleted_successfully'),
							{
								classname: 'bg-success text-light',
								delay: TOAST_DEFAULT_DELAY,
							},
						);
						this.getJobExtraFieldsGroupsList();
					});
				}
			})
			.catch(() => {})
			.finally();
	}

	removeUnneededConfig(): void {
		this.extraFieldsList.forEach((extraField: JobExtraFieldInput) => {
			if (extraField.type === INPUT_BUILDER_TYPES.FREE_TEXT) {
				extraField.config = {
					...extraField.config,
					disableResize: false,
				};
			}
		});
	}

	changePage(event: any): void {
		this.paginationService.changePage(event);
		this.searchQuery.page = this.paginationService.pagination.page;
	}
}
