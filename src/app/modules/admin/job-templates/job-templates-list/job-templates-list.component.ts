import { JobTemplateResponse } from '@shared/models/job-template.model';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { JobTemplateService } from './../services/job-template.service';
import { Component, OnInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { FilterStatusOptions } from '@shared/models/user.model';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { ToastService } from '@shared/services/toast/toast.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { downloadFile } from '@shared/utilities/download-file';
import { FileUpload } from '@shared/components/form-inputs/components/file-upload/file-upload';
import { FormGroup } from '@angular/forms';
import { Observable } from 'rxjs';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { apiPaths } from '@shared/api-paths';
import { OrgStructeSelectionModalComponent } from '@shared/components/orgstructe-selection/orgstructe-selection-modal.component';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { EXCEL_EXTENSIONS } from '@shared/constants/inputs';
import { Location } from '@angular/common';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';

@Component({
	selector: 'hyr-job-templates-list',
	templateUrl: './job-templates-list.component.html',
	styleUrls: ['./job-templates-list.component.scss'],
})
export class JobTemplatesListComponent implements OnInit {
	templates!: JobTemplateResponse;
	noResultsFound = false;
	searchQuery = {
		name: '',
		status: FilterStatusOptions.ACTIVE,
	};
	bulkCvs!: FileUpload;
	formGroup: FormGroup = new FormGroup({});
	canCreate = false;
	canUpdate = false;
	canDelete = false;
	canDownload = false;
	canUpload = false;

	constructor(
		public modalService: NgbModal,
		public translateService: TranslateService,
		private jobTemplateService: JobTemplateService,
		private toastService: ToastService,
		private router: Router,
		private currentUserService: CurrentUserService,
		private inputsGeneratorService: InputsGeneratorService,
		private route: ActivatedRoute,
		private location: Location,
		public filtersV2Service: FiltersV2Service,
	) {}

	ngOnInit(): void {
		//read selected filter or search query from url if exist
		const queryParams = this.route.snapshot.queryParams;
		this.searchQuery.status = queryParams?.filter || FilterStatusOptions.ACTIVE;
		this.searchQuery.name = queryParams?.query || '';

		this.initRoles();
		this.route.paramMap.subscribe((params: ParamMap) => {
			const pageNum = Number(params?.get('page'));
			if (this.filtersV2Service.submitClicked) {
				this.filtersV2Service.pagination.page = 1;
				this.filtersV2Service.changePageInUrl(pageNum, 1);
				this.filtersV2Service.submitClicked = false;
			} else if (pageNum !== this.filtersV2Service.pagination.page && pageNum > 1) {
				this.filtersV2Service.pagination.page = pageNum;
			}
			this.getJobTemplates(this.filtersV2Service.pagination.page || 1);
		});
		this.initForm();
	}

	initForm(): void {
		this.bulkCvs = new FileUpload({
			key: 'bulCvs',
			label: 'settings.job_templates.import_job_templates',
			config: {
				accept: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel',
				extensions: EXCEL_EXTENSIONS,
				hideTopLabel: true,
				asButton: true,
				buttonClasses: 'btn-primary w-100',
				showPreviewContainer: false,
				customValidator: (file: File): Observable<boolean> => {
					const validateJobTemplateFileObservable = this.jobTemplateService.validateJobTemplateFile(file);
					validateJobTemplateFileObservable.subscribe(() => {
						this.getJobTemplates();
					});
					return validateJobTemplateFileObservable;
				},
				classes: 'w-100',
			},
		});
		this.formGroup = this.inputsGeneratorService.generateFormGroup([this.bulkCvs]);
	}

	downloadBulkJobTemplate(): void {
		this.modalService.open(OrgStructeSelectionModalComponent).result.then(
			selectedOrgStructId => {
				this.jobTemplateService
					.getBulkJobTemplate({ org_structure: selectedOrgStructId })
					.subscribe((response: { file_key: string }) => {
						response.file_key?.split('_').splice(0, 1).join('_');
						downloadFile(
							apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(response.file_key)),
							response.file_key,
						);
					});
			},
			() => {},
		);
	}

	initRoles(): void {
		this.canCreate =
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_TEMPLATES_CREATE) ||
			this.currentUserService.isSuperAdmin();

		this.canUpdate =
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_TEMPLATES_UPDATE) ||
			this.currentUserService.isSuperAdmin();

		this.canDelete =
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_TEMPLATES_DELETE) ||
			this.currentUserService.isSuperAdmin();

		this.canDownload =
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_TEMPLATES_DOWNLOAD) ||
			this.currentUserService.isSuperAdmin();

		this.canUpload =
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_TEMPLATES_UPLOAD) ||
			this.currentUserService.isSuperAdmin();
	}

	getJobTemplates(page = 1, params = {}): void {
		this.jobTemplateService.get({ ...params, page, ...this.searchQuery }).subscribe(
			(templates: any) => {
				this.filtersV2Service.setPagination(page, templates.totalDocs, templates.limit);
				this.templates = templates;
				this.noResultsFound = !templates.docs.length;
			},
			() => (this.noResultsFound = true),
		);
	}

	changePage(page: any): void {
		this.filtersV2Service.changePage(page);
		this.getJobTemplates(page);
	}

	submitSearch($event: { query: any; filter: FilterStatusOptions }): void {
		this.location.go(this.router.url);
		this.searchQuery = {
			name: $event.query,
			status: $event.filter,
		};
		this.changePage(1);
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
		this.router.navigate([`/admin/job-templates/update/${templateId}`]);
	}

	validateJobTemplateFile($event: any): void {
		this.jobTemplateService.validateJobTemplateFile($event).subscribe(() => {
			this.getJobTemplates();
		});
	}

	creatTemplate(): void {
		this.router.navigateByUrl('/admin/job-templates/create');
	}
}
