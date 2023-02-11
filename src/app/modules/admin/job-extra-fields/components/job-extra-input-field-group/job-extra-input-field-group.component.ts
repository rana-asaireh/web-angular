import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { JobExtraFieldsService } from '../../service/job-extra-fields.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { ActivatedRoute, NavigationStart, ParamMap, Router } from '@angular/router';
// import { scrollToFirstInvalidControl } from '@shared/utilities/scroll-to';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { JobExtraFieldInput, JobExtraFields, JobExtraFieldInputItem } from '@shared/models/job-extra_fields.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { JobExtraInputFieldModalComponent } from '../job-extra-input-field-modal/job-extra-input-field-modal.component';
import { compareObject } from '@shared/utilities/object';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { INPUT_ACTION, TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { FilterStatusOptions } from '@shared/models/user.model';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';

@Component({
	selector: 'hyr-job-extra-input-field-group',
	templateUrl: './job-extra-input-field-group.component.html',
	styleUrls: ['./job-extra-input-field-group.component.scss'],
})
export class JobExtraInputFieldGroupComponent implements OnInit {
	formGroup: FormGroup = new FormGroup({});
	inputBuilderModalReference: NgbModalRef | null = null;

	extraFieldsList: JobExtraFieldInput[] = [];
	extraFieldsListClone: JobExtraFieldInput[] = [];

	list!: JobExtraFields;

	extraFieldsGroupId = '';
	canCreate = false;
	canUpdate = false;
	canDelete = false;
	INPUT_ACTION = INPUT_ACTION;
	action = '';
	extraFieldChanges = false;
	dismissChanges = false;
	deleteAllExtraFields = false;
	submitChangesClicked = false;
	selectedFilter = FilterStatusOptions.ACTIVE;
	searchQuery: any = {
		query: '',
	};
	isLoading = false;
	/* showWarningMsg Set when the first version of the extra fields array is not equal to the current
	extra fields array (there are some modifications to the array)*/
	showWarningMsg = false;
	constructor(
		private jobExtraFieldsService: JobExtraFieldsService,
		public modalService: NgbModal,
		private toastService: ToastService,
		private translateService: TranslateService,
		private router: Router,
		private currentUserService: CurrentUserService,
		private route: ActivatedRoute,
		public paginationService: PaginationService,
	) {}

	ngOnInit(): void {
		this.initRoles();
		// this.checkIfRedirectionAllowed();
		this.route.queryParamMap.subscribe((params: ParamMap) => {
			const queryParams = this.route.snapshot.queryParams;
			this.selectedFilter = queryParams?.filter || FilterStatusOptions.ACTIVE;
			this.searchQuery = { query: queryParams?.term || '', filter: this.selectedFilter };
			this.paginationService.pagination.page = +(params.get('page') || '1');
			this.getJobExtraFieldsGroupsList(this.paginationService.pagination.page);
		});
	}

	initRoles(): void {
		this.canCreate = this.currentUserService.hasPermission(ADMIN_ROLES.JOB_EXTRA_FIELDS_CREATE);
		this.canUpdate = this.currentUserService.hasPermission(ADMIN_ROLES.JOB_EXTRA_FIELDS_UPDATE);
		this.canDelete = this.currentUserService.hasPermission(ADMIN_ROLES.JOB_EXTRA_FIELDS_DELETE);
	}

	checkIfRedirectionAllowed(): void {
		/*
		When starting any attempt to redirection from this page, the following fields are checked:
			1. redirection are allowed only if the user is not create, update or delete job extra fields
			2. extraFieldChanges set if the first clone of extra fields does not equal the current extra fields
			3. deleteAllExtraFields set if the user delete all extra fields
			4. submitChangesClicked set if the user click on submit changes button
			5. dismissChanges set if the user click on the ok button on the modal that appears when the
			user tries to navigate to another page and have unsaved changes

		The user is prevented from existing this page if they have any changes that have not been saved yet,
		or if t hey chooses to exit without saving these changes
		*/
		this.router.events.subscribe(event => {
			if (event instanceof NavigationStart) {
				this.extraFieldChanges = compareObject(this.extraFieldsList, this.extraFieldsListClone);
				if (
					!this.extraFieldChanges &&
					!this.dismissChanges &&
					!this.deleteAllExtraFields &&
					!this.submitChangesClicked
				) {
					const currentRoute = this.router.routerState;
					this.router.navigateByUrl(currentRoute.snapshot.url, { skipLocationChange: true });
					this.showRedirectionConfirmation(event);
				}
			}
		});
	}

	showRedirectionConfirmation(event: any): void {
		const modalReference = this.modalService.open(ModalComponent, {
			size: 'lg',
			centered: true,
		});
		modalReference.componentInstance.header = this.translateService.instant('settings.extra_fields.warning');
		modalReference.componentInstance.body = this.translateService.instant('settings.extra_fields.warning_msg');
		modalReference.result.then(
			() => {
				this.dismissChanges = true;
				this.router.navigateByUrl(event.url);
			},
			() => {},
		);
	}

	getJobExtraFieldsGroupsList(page = 1): void {
		console.log(page);
		this.jobExtraFieldsService.getAll({ ...this.route.snapshot.queryParams }).subscribe(data => {
			console.log(data, 'dataaaaaaaaaaaaaaaaaaaaaaa');
			this.list = data;
		});

		// this.jobExtraFieldsService.findOne().subscribe((data: JobExtraFieldsGroup) => {
		// 	if (data) {
		// 		console.log(data);
		// 		this.extraFieldsGroupId = data._id;
		// 		this.action = this.INPUT_ACTION.UPDATE;
		// 		data.job_extra_fields.forEach((extraField: JobExtraFieldInput) => {
		// 			if (extraField.type === INPUT_BUILDER_TYPES.SINGLE_CHOICES) {
		// 				extraField.config = {
		// 					...extraField.config,
		// 					hideTopLabel: false,
		// 				};
		// 			}
		// 			this.extraFieldsList.push(extraField);
		// 			this.extraFieldsListClone.push(extraField);
		// 		});
		// 	} else {
		// 		this.extraFieldsGroupId = '';
		// 		this.action = this.INPUT_ACTION.CREATE;
		// 		this.extraFieldsList = [];
		// 	}
		// });
	}

	showExtraFieldsBuilderModal(input: JobExtraFieldInputItem | null = null): void {
		this.inputBuilderModalReference = this.modalService.open(JobExtraInputFieldModalComponent, {
			centered: true,
		});
		this.inputBuilderModalReference.componentInstance.action = input
			? this.INPUT_ACTION.UPDATE
			: this.INPUT_ACTION.CREATE;
		this.inputBuilderModalReference.componentInstance.inputData = input;
		this.inputBuilderModalReference.componentInstance.showValidations = true;

		this.inputBuilderModalReference.result.then(
			(modalData: { value: JobExtraFieldInputItem; action: string }) => {
				if (modalData.value.type === INPUT_BUILDER_TYPES.SINGLE_CHOICES) {
					modalData.value.config = {
						...modalData.value.config,
						hideTopLabel: false,
					};
				}
				if (modalData.action === this.INPUT_ACTION.UPDATE) {
					// add the new changes for the selected dynamic input
					// this.extraFieldsList[index] = modalData.value;
					console.log(modalData.value);
					this.jobExtraFieldsService.update(modalData.value, modalData.value._id).subscribe(data => {
						console.log(data, 'dataaaaaaaaaaaaaaaaaaaaaaa');
					});
				} else {
					// // on add new
					// const fieldExists = this.extraFieldsList.find(field => field.label === modalData.value.label);
					// if (fieldExists) {
					// 	this.toastService.show(this.translateService.instant('settings.extra_fields.cant_add_field'), {
					// 		classname: 'bg-danger text-light',
					// 	});
					// 	return;
					// }
					// this.extraFieldsList.push(modalData.value);

					this.jobExtraFieldsService.create(modalData.value).subscribe(data => {
						console.log(data, 'dataaaaaaaaaaaaaaaaaaaaaaa');
					});
				}
				this.showWarningMsg = !compareObject(this.extraFieldsList, this.extraFieldsListClone);
				this.deleteAllExtraFields = false;
				this.submitChangesClicked = false;
			},

			() => {},
		);
	}

	onDeleteRestore(jobExtraFieldInputItem: JobExtraFieldInputItem): void {
		const deleted = jobExtraFieldInputItem.deleted;
		const name = jobExtraFieldInputItem.name;
		const modal = this.modalService.open(ModalComponent, { centered: true });

		if (deleted) {
			modal.componentInstance.body = this.translateService.instant(
				'settings.offer_settings.restore_form_modal_text',
				{
					form: name,
				},
			);
		} else {
			modal.componentInstance.body = this.translateService.instant(
				'settings.offer_settings.delete_form_modal_text',
				{
					form: name,
				},
			);
		}

		modal.result
			.then(result => {
				if (result) {
					this.isLoading = true;
					this.jobExtraFieldsService.delete(jobExtraFieldInputItem._id, deleted).subscribe(
						() => {
							this.toastService.show(
								this.translateService.instant(
									jobExtraFieldInputItem.deleted
										? 'settings.restore_value_success'
										: 'settings.delete_value_success',
									{ value: jobExtraFieldInputItem.name },
								),
								{ classname: 'bg-success text-light', delay: TOAST_DEFAULT_DELAY },
							);
						},

						() => {
							this.isLoading = false;
						},
						() => {
							// set search bar filter to active
							this.getJobExtraFieldsGroupsList();
							this.isLoading = false;
						},
					);
				}
			})
			.catch(() => {})
			.finally();
	}

	deleteField(index: number): void {
		const modal = this.modalService.open(ModalComponent, { centered: true });
		modal.componentInstance.body = this.translateService.instant(
			'settings.extra_fields.are_you_sure_want_to_remove_field',
		);

		modal.result
			.then(result => {
				if (result) {
					this.extraFieldsList.splice(index, 1);
					this.showWarningMsg = !compareObject(this.extraFieldsList, this.extraFieldsListClone);
					this.deleteAllExtraFields = false;
					this.submitChangesClicked = false;
					this.toastService.show(
						this.translateService.instant('settings.extra_fields.field_deleted_successfully'),
						{
							classname: 'bg-success text-light',
						},
					);
				}
			})
			.catch(() => {})
			.finally();
	}

	submitExtraFieldsGroup(): void {
		// this.formGroup.markAllAsTouched();
		// scrollToFirstInvalidControl();
		// if (this.action === this.INPUT_ACTION.CREATE) {
		// 	this.jobExtraFieldsService.create({ job_extra_fields: this.extraFieldsList }).subscribe(
		// 		(data: JobExtraFieldsGroup) => {
		// 			this.submitChangesClicked = true;
		// 			this.showWarningMsg = false;
		// 			this.toastService.show(
		// 				this.translateService.instant('settings.extra_fields.extra_field_added_successfully'),
		// 				{
		// 					classname: 'bg-success text-light',
		// 				},
		// 			);
		// 			this.action = this.INPUT_ACTION.UPDATE;
		// 			this.extraFieldsGroupId = data._id;
		// 		},
		// 		() => {
		// 			console.log('sadsadasd');
		// 		},
		// 	);
		// } else {
		// 	this.jobExtraFieldsService
		// 		.update({ job_extra_fields: this.extraFieldsList }, this.extraFieldsGroupId)
		// 		.subscribe(() => {
		// 			this.submitChangesClicked = true;
		// 			this.showWarningMsg = false;
		// 			this.toastService.show(
		// 				this.translateService.instant('settings.extra_fields.extra_field_updated_successfully'),
		// 				{
		// 					classname: 'bg-success text-light',
		// 				},
		// 			);
		// 			setTimeout(() => {
		// 				this.router.navigate(['/admin/job-extra-fields']);
		// 			}, REDIRECT_AFTER_TIME);
		// 		});
		// }
	}

	deleteJobExtraFieldsGroup(): void {
		const modal = this.modalService.open(ModalComponent, { centered: true });
		modal.componentInstance.body = this.translateService.instant(
			'settings.extra_fields.delete_job_extra_fields_group_modal_text',
		);

		modal.result
			.then(result => {
				if (result) {
					this.jobExtraFieldsService.delete(this.extraFieldsGroupId).subscribe(
						() => {
							this.deleteAllExtraFields = true;
							this.showWarningMsg = false;
							this.action = this.INPUT_ACTION.CREATE;
							this.toastService.show(
								this.translateService.instant('settings.extra_fields.group_deleted_successfully'),
								{
									classname: 'bg-success text-light',
								},
							);
						},
						error => {
							this.toastService.show(this.translateService.instant(error?.error?.message), {
								classname: 'bg-danger text-light',
							});
						},
						() => {
							this.extraFieldsList = [];
							this.extraFieldsGroupId = '';
						},
					);
				}
			})
			.catch(() => {})
			.finally();
	}

	reset($event: FormGroup): void {
		$event.reset();
		this.searchQuery.status = FilterStatusOptions.ACTIVE;
		this.router.navigate([], { queryParams: {} });
	}
}
