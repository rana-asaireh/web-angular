import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { JobExtraFieldsService } from '../service/job-extra-fields.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { ADMIN_ROLES, INPUT_ACTION, REDIRECT_AFTER_TIME, TOAST_DEFAULT_DELAY } from '@shared/constants';
import { NavigationStart, Router } from '@angular/router';
import { scrollToFirstInvalidControl } from '@shared/utilities/scroll-to';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { JobExtraFieldInput, JobExtraFieldsGroup } from '@shared/models/job-extra_fields.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { JobExtraInputFieldModalComponent } from './job-extra-input-field-modal/job-extra-input-field-modal.component';
import { comparObject } from '@shared/utilities/object';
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
	showWarningMsg = false;
	constructor(
		private jobExtraFieldsService: JobExtraFieldsService,
		public modalService: NgbModal,
		private toastService: ToastService,
		private translateService: TranslateService,
		private router: Router,
		private currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {
		this.initRoles();
		this.getJobExtraFieldsGroupsList();
		this.router.events.subscribe(event => {
			if (event instanceof NavigationStart) {
				this.extraFieldChanges = comparObject(this.extraFieldsList, this.extraFieldsListClone);
				if (
					!this.extraFieldChanges &&
					!this.dismissChanges &&
					!this.deleteAllExtraFields &&
					!this.submitChangesClicked
				) {
					const currentRoute = this.router.routerState;
					this.router.navigateByUrl(currentRoute.snapshot.url, { skipLocationChange: true });
					this.checkRedirection(event);
				}
			}
		});
	}

	checkRedirection(event: any): void {
		const modalReference = this.modalService.open(ModalComponent, {
			size: 'lg',
		});
		modalReference.componentInstance.header = this.translateService.instant(
			'There are some changes that have not been preserved',
		);
		modalReference.componentInstance.body = this.translateService.instant(
			'You have made some changes, do you want to leave without saving?',
		);
		modalReference.result.then(
			() => {
				this.dismissChanges = true;
				this.router.navigateByUrl(event.url);
			},
			() => {},
		);
	}

	getJobExtraFieldsGroupsList(): void {
		this.jobExtraFieldsService.findOne().subscribe((data: JobExtraFieldsGroup) => {
			if (data) {
				this.extraFieldsGroupId = data._id;
				this.action = this.INPUT_ACTION.UPDATE;
				data.job_extra_fields.forEach((extraField: JobExtraFieldInput) => {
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
				this.showWarningMsg = !comparObject(this.extraFieldsList, this.extraFieldsListClone);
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
					this.showWarningMsg = !comparObject(this.extraFieldsList, this.extraFieldsListClone);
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

	submitExtraFieldsGroup(): void {
		this.formGroup.markAllAsTouched();
		scrollToFirstInvalidControl();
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
}
