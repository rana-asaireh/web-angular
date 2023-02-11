import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { JobExtraFieldsService } from '../../service/job-extra-fields.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { ActivatedRoute, NavigationStart, ParamMap, Router } from '@angular/router';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { JobExtraFieldInput, JobExtraFieldsList, JobExtraFieldItem } from '@shared/models/job-extra_fields.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { JobExtraInputFieldModalComponent } from '../job-extra-input-field-modal/job-extra-input-field-modal.component';
import { compareObject } from '@shared/utilities/object';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { INPUT_ACTION } from '@shared/constants/general';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { FilterStatusOptions } from '@shared/models/user.model';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';

@Component({
	selector: 'hyr-job-extra-input-field-list',
	templateUrl: './job-extra-input-field-list.component.html',
	styleUrls: ['./job-extra-input-field-list.component.scss'],
})
export class JobExtraInputFieldListComponent implements OnInit {
	inputBuilderModalReference: NgbModalRef | null = null;
	extraFieldsList: JobExtraFieldsList[] = [];
	extraFieldsListClone: JobExtraFieldInput[] = [];
	jobExtraFieldsList!: JobExtraFieldsList;
	canCreate = false;
	canUpdate = false;
	canDelete = false;
	INPUT_ACTION = INPUT_ACTION;
	extraFieldChanges = false;
	dismissChanges = false;
	selectedFilter = FilterStatusOptions.ACTIVE;
	searchQuery: any = {
		term: '',
		status: FilterStatusOptions.ACTIVE,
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
			this.searchQuery = { term: queryParams?.term || '', status: this.selectedFilter };
			this.paginationService.pagination.page = +(params.get('page') || '1');
			this.getJobExtraFieldsList();
		});
	}

	initRoles(): void {
		this.canCreate = this.currentUserService.hasPermission(ADMIN_ROLES.JOB_EXTRA_FIELDS_CREATE);
		this.canUpdate = this.currentUserService.hasPermission(ADMIN_ROLES.JOB_EXTRA_FIELDS_UPDATE);
		this.canDelete = this.currentUserService.hasPermission(ADMIN_ROLES.JOB_EXTRA_FIELDS_DELETE);
	}

	getJobExtraFieldsList(): void {
		this.isLoading = true;
		this.jobExtraFieldsService
			.getAll({
				page: this.paginationService.pagination.page,
				status: this.searchQuery.status,
				name: this.searchQuery.term || '',
				limit: '12',
			})
			.subscribe(
				data => {
					this.jobExtraFieldsList = data;
					this.paginationService.setPagination(
						this.paginationService.pagination.page,
						data.totalDocs,
						data.limit,
					);
					this.isLoading = false;
				},
				() => {
					this.isLoading = false;
					this.toastService.show(
						this.translateService.instant('settings.offer_settings.loading_failed_message'),
						{ classname: 'bg-danger text-light' },
					);
				},
			);
	}

	showExtraFieldsBuilderModal(input: JobExtraFieldItem | null = null): void {
		this.inputBuilderModalReference = this.modalService.open(JobExtraInputFieldModalComponent, {
			centered: true,
		});
		this.inputBuilderModalReference.componentInstance.action = input
			? this.INPUT_ACTION.UPDATE
			: this.INPUT_ACTION.CREATE;
		this.inputBuilderModalReference.componentInstance.inputData = input;
		this.inputBuilderModalReference.componentInstance.showValidations = true;

		this.inputBuilderModalReference.result.then(
			(modalData: { value: JobExtraFieldItem; action: string }) => {
				this.isLoading = true;
				if (modalData.value.type === INPUT_BUILDER_TYPES.SINGLE_CHOICES) {
					modalData.value.config = {
						...modalData.value.config,
						hideTopLabel: false,
					};
				}
				if (modalData.action === this.INPUT_ACTION.UPDATE) {
					this.jobExtraFieldsService.update(modalData.value, modalData.value._id).subscribe(() => {
						this.onActionSuccess({ message: 'settings.extra_fields.extra_field_updated_successfully' });
					});
				} else {
					this.jobExtraFieldsService.create(modalData.value).subscribe(() => {
						this.onActionSuccess({
							message: 'settings.extra_fields.extra_field_added_successfully',
						});
					});
				}
				this.showWarningMsg = !compareObject(this.extraFieldsList, this.extraFieldsListClone);
			},

			() => {
				this.isLoading = false;
			},
		);
	}

	onDeleteRestore(jobExtraFieldInputItem: JobExtraFieldItem): void {
		const deleted = jobExtraFieldInputItem.deleted;
		const name = jobExtraFieldInputItem.label;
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
							this.onActionSuccess({
								message: jobExtraFieldInputItem.deleted
									? 'settings.restore_value_success'
									: 'settings.delete_value_success',
								value: name,
							});
						},

						() => {
							this.isLoading = false;
						},
						() => {
							this.isLoading = false;
						},
					);
				}
			})
			.catch(() => {})
			.finally();
	}

	onActionSuccess({ message, value = '' }: { message: string; value?: string }): void {
		this.getJobExtraFieldsList();
		this.toastService.show(this.translateService.instant(message, { value }), {
			classname: 'bg-success text-light',
		});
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
				if (!this.extraFieldChanges && !this.dismissChanges) {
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

	changePage(event: any): void {
		this.paginationService.changePage(event);
		this.paginationService.updateURL();
	}

	reset($event: FormGroup): void {
		$event.reset();
		this.searchQuery.status = FilterStatusOptions.ACTIVE;
		this.router.navigate([], { queryParams: {} });
	}
}
