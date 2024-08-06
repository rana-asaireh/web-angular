import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { JobExtraFieldsService } from '../../service/job-extra-fields.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { JobExtraFieldsList, JobExtraFieldItem } from '@shared/models/job-extra-fields.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { INPUT_ACTION, JOB_POST_GENERAL } from '@shared/constants/general';
import { FilterStatusOptions } from '@shared/models/user.model';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { INPUT_BUILDER_INPUTS_ICONS } from '@shared/constants/inputs';

@Component({
	selector: 'hyr-job-extra-input-field-list',
	templateUrl: './job-extra-input-field-list.component.html',
	styleUrls: ['./job-extra-input-field-list.component.scss'],
})
export class JobExtraInputFieldListComponent implements OnInit {
	inputBuilderModalReference: NgbModalRef | null = null;
	jobExtraFieldsList!: JobExtraFieldsList;
	canCreate = false;
	canUpdate = false;
	canDelete = false;
	INPUT_ACTION = INPUT_ACTION;
	selectedFilter = FilterStatusOptions.ACTIVE;
	isLoading = false;
	searchQuery: any = {
		term: '',
		status: FilterStatusOptions.ACTIVE,
	};
	searchInputValue = '';
	INPUT_BUILDER_INPUTS_ICONS = INPUT_BUILDER_INPUTS_ICONS;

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
		this.route.queryParamMap.subscribe((params: ParamMap) => {
			const queryParams = this.route.snapshot.queryParams;
			this.selectedFilter = queryParams?.filter || FilterStatusOptions.ACTIVE;
			this.searchQuery = { term: queryParams?.term || '', status: this.selectedFilter };
			this.paginationService.pagination.page = +(params.get('page') || '1');
			this.searchInputValue = params.get(JOB_POST_GENERAL.TERM) || '';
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
				term: this.searchQuery.term || '',
			})
			.subscribe(
				data => {
					this.jobExtraFieldsList = data;
					this.paginationService.setPagination(data.page, data.totalDocs, data.limit);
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
			modal.componentInstance.header = this.translateService.instant('settings.dropdown_values.restore');
		} else {
			modal.componentInstance.body = this.translateService.instant(
				'settings.offer_settings.delete_form_modal_text',
				{
					form: name,
				},
			);
			modal.componentInstance.header = this.translateService.instant('settings.dropdown_values.delete');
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

	changePage(event: any): void {
		this.paginationService.changePage(event);
	}

	reset($event: FormGroup): void {
		$event.reset();
		this.searchQuery.status = FilterStatusOptions.ACTIVE;
		this.router.navigate([], { queryParams: {} });
	}

	onExtraFieldItemUpdate({ itemId }: { itemId: string }): void {
		this.router.navigate([`admin/job-extra-fields/update/${itemId}`]);
	}
}
