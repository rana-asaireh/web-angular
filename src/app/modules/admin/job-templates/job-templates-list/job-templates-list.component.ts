import { ADMIN_ROLES } from './../../../../shared/constants';
import { JobTemplateResponse } from '@shared/models/job-template.model';
import { Router } from '@angular/router';
import { JobTemplateService } from './../services/job-template.service';
import { Component, OnInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { getPaginationInitials, TOAST_DEFAULT_DELAY } from '@shared/constants';
import { Pagination } from '@shared/models/pagination.model';
import { FilterStatusOptions } from '@shared/models/user.model';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { ToastService } from '@shared/services/toast/toast.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-job-templates-list',
	templateUrl: './job-templates-list.component.html',
	styleUrls: ['./job-templates-list.component.scss'],
})
export class JobTemplatesListComponent implements OnInit {
	pagination: Pagination = getPaginationInitials();
	templates!: JobTemplateResponse;
	noResultsFound = false;
	searchQuery = {
		name: '',
		status: FilterStatusOptions.ACTIVE,
	};
	canUpsert = false;

	constructor(
		public modalService: NgbModal,
		public translateService: TranslateService,
		private jobTemplateService: JobTemplateService,
		private toastService: ToastService,
		private router: Router,
		private currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {
		this.initRoles();
		this.getJobTemplates();
	}

	initRoles(): void {
		this.canUpsert = this.currentUserService.hasPermission(ADMIN_ROLES.JOB_TEMPLATES_CREATE_UPDATE_DELETE);
	}

	getJobTemplates(page = 1, params = {}): void {
		this.jobTemplateService.get({ ...params, page, ...this.searchQuery }).subscribe(
			(templates: any) => {
				this.setPagination({ page, collectionSize: templates.totalDocs, pageSize: templates.limit });
				this.templates = templates;
				this.noResultsFound = !templates.docs.length;
			},
			() => (this.noResultsFound = true),
		);
	}

	setPagination(pagination: { page: number; collectionSize: number; pageSize: number }): void {
		this.pagination = pagination;
	}

	changePage(page: any): void {
		this.getJobTemplates(page);
	}

	submitSearch($event: { query: any; filter: FilterStatusOptions }): void {
		this.searchQuery = {
			name: $event.query,
			status: $event.filter,
		};
		this.getJobTemplates();
	}

	deleteModal(template: any): void {
		const modal = this.modalService.open(ModalComponent, { centered: true });

		modal.componentInstance.body = this.translateService.instant(
			template.deleted
				? 'settings.job_templates.restore_form_modal_text'
				: 'settings.job_templates.delete_form_modal_text',
			{
				template: template.title,
			},
		);

		modal.result
			.then(result => {
				if (result) {
					this.jobTemplateService.delete(template._id, template.deleted || false).subscribe(() => {
						this.getJobTemplates();
						this.toastService.show(
							this.translateService.instant(
								template.deleted
									? 'settings.job_templates.restored_successfully'
									: 'settings.job_templates.deleted_successfully',
							),
							{ classname: 'bg-success text-light', delay: TOAST_DEFAULT_DELAY },
						);
					});
				}
			})
			.catch(() => {});
	}

	onEdit(templateId: string): void {
		this.router.navigate([`/admin/job-templates/${templateId}`]);
	}
}
