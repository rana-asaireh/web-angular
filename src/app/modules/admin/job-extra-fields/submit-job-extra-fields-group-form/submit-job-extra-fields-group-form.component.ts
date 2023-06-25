import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { JobExtraFieldsService } from '../service/job-extra-fields.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { NavigationStart, Router } from '@angular/router';
import { scrollToFirstInvalidControl } from '@shared/utilities/scroll-to';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { JobExtraFieldInput, JobExtraFieldsGroup } from '@shared/models/job-extra_fields.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { JobExtraInputFieldModalComponent } from './job-extra-input-field-modal/job-extra-input-field-modal.component';
import { compareObject } from '@shared/utilities/object';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { INPUT_ACTION, REDIRECT_AFTER_TIME, TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { LocationStrategy } from '@angular/common';
@Component({
	selector: 'hyr-submit-job-extra-fields-group-form',
	templateUrl: './submit-job-extra-fields-group-form.component.html',
	styleUrls: ['./submit-job-extra-fields-group-form.component.scss'],
})
export class SubmitJobExtraFieldsGroupFormComponent implements OnInit {
	formGroup: FormGroup = new FormGroup({});
	inputBuilderModalReference: NgbModalRef | null = null;
	extraFieldsList: JobExtraFieldInput[] = [];
	extraFieldsListClone: JobExtraFieldInput[] = [];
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
		private location: LocationStrategy,
	) {
		// check if back or forward button is pressed.
		history.pushState(null, '', window.location.href);
		this.location.onPopState(() => {
			this.checkCondition();
		});
	}

	ngOnInit(): void {
		this.initRoles();
		this.getJobExtraFieldsGroupsList();
		this.checkIfRedirectionAllowed();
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
			if (event instanceof NavigationStart && event.navigationTrigger !== 'popstate') {
				this.checkCondition(event);
			}
		});
	}
	showRedirectionConfirmation(event: any): void {
		const modalReference = this.modalService.open(ModalComponent, {
			size: 'lg',
		});
		modalReference.componentInstance.header = this.translateService.instant('settings.extra_fields.warning');
		modalReference.componentInstance.body = this.translateService.instant('settings.extra_fields.warning_msg');
		modalReference.result.then(
			() => {
				this.dismissChanges = true;
				event ? this.router.navigateByUrl(event.url) : history.back();
			},
			() => {
				event ? '' : history.pushState(null, '', window.location.href);
			},
		);
	}

	getJobExtraFieldsGroupsList(): void {
		this.jobExtraFieldsService.findOne().subscribe((data: JobExtraFieldsGroup) => {
			if (data) {
				this.extraFieldsGroupId = data._id;
				this.action = this.INPUT_ACTION.UPDATE;
				data.job_extra_fields.forEach((extraField: JobExtraFieldInput) => {
					if (extraField.type === INPUT_BUILDER_TYPES.SINGLE_CHOICES) {
						extraField.config = {
							...extraField.config,
							hideTopLabel: false,
						};
					}
					if (extraField.type === INPUT_BUILDER_TYPES.FREE_TEXT) {
						extraField.config = {
							...extraField.config,
							disableResize: true,
						};
					}
					this.extraFieldsList.push(extraField);
					this.extraFieldsListClone.push(extraField);
				});
			} else {
				this.extraFieldsGroupId = '';
				this.action = this.INPUT_ACTION.CREATE;
				this.extraFieldsList = [];
			}
		});
	}

	initRoles(): void {
		this.canCreate = this.currentUserService.hasPermission(ADMIN_ROLES.JOB_EXTRA_FIELDS_CREATE);
		this.canUpdate = this.currentUserService.hasPermission(ADMIN_ROLES.JOB_EXTRA_FIELDS_UPDATE);
		this.canDelete = this.currentUserService.hasPermission(ADMIN_ROLES.JOB_EXTRA_FIELDS_DELETE);
	}

	showExtraFieldsBuilderModal(input: JobExtraFieldInput | null = null, index: number = -1): void {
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
				if (modalData.action === this.INPUT_ACTION.UPDATE && index >= 0) {
					// add the new changes for the selected dynamic input
					this.extraFieldsList[index] = modalData.value;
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
					this.extraFieldsList.push(modalData.value);
				}
				this.showWarningMsg = !compareObject(this.extraFieldsList, this.extraFieldsListClone);
				this.deleteAllExtraFields = false;
				this.submitChangesClicked = false;
			},

			() => {},
		);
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
							delay: TOAST_DEFAULT_DELAY,
						},
					);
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

	submitExtraFieldsGroup(): void {
		this.formGroup.markAllAsTouched();
		scrollToFirstInvalidControl();
		this.removeUnneededConfig();
		if (this.action === this.INPUT_ACTION.CREATE) {
			this.jobExtraFieldsService
				.create({ job_extra_fields: this.extraFieldsList })
				.subscribe((data: JobExtraFieldsGroup) => {
					this.submitChangesClicked = true;
					this.showWarningMsg = false;
					this.toastService.show(
						this.translateService.instant('settings.extra_fields.extra_field_added_successfully'),
						{
							classname: 'bg-success text-light',
							delay: TOAST_DEFAULT_DELAY,
						},
					);
					this.action = this.INPUT_ACTION.UPDATE;
					this.extraFieldsGroupId = data._id;
				});
		} else {
			this.jobExtraFieldsService
				.update({ job_extra_fields: this.extraFieldsList }, this.extraFieldsGroupId)
				.subscribe(() => {
					this.submitChangesClicked = true;
					this.showWarningMsg = false;
					this.toastService.show(
						this.translateService.instant('settings.extra_fields.extra_field_updated_successfully'),
						{
							classname: 'bg-success text-light',
							delay: TOAST_DEFAULT_DELAY,
						},
					);
					setTimeout(() => {
						this.router.navigate(['/admin/job-extra-fields']);
					}, REDIRECT_AFTER_TIME);
				});
		}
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
									delay: TOAST_DEFAULT_DELAY,
								},
							);
						},
						error => {
							this.toastService.show(this.translateService.instant(error?.error?.message), {
								classname: 'bg-danger text-light',
								delay: TOAST_DEFAULT_DELAY,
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

	checkCondition(event?: NavigationStart): void {
		this.extraFieldChanges = compareObject(this.extraFieldsList, this.extraFieldsListClone);
		if (
			!this.extraFieldChanges &&
			!this.dismissChanges &&
			!this.deleteAllExtraFields &&
			!this.submitChangesClicked
		) {
			const currentRoute = this.router.routerState;
			this.router.navigateByUrl(currentRoute.snapshot.url, { skipLocationChange: false });
			this.showRedirectionConfirmation(event);
		}
	}
}
