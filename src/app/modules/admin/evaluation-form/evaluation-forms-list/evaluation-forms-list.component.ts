import { Component, OnInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ADMIN_ROLES, getPaginationInitials } from '@shared/constants';
import { EvaluationForm, EvaluationForms } from '@shared/models/evaluation-forms.model';
import { Pagination } from '@shared/models/pagination.model';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { TranslateService } from '@ngx-translate/core';
import { ALERT_TYPES } from '@shared/components/alert/alert.component';
import { HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { EvaluationFormService } from '../service/evaluation-form.service';
import { FilterStatusOptions } from '@shared/models/user.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-evaluation-forms-list',
	templateUrl: './evaluation-forms-list.component.html',
	styleUrls: ['./evaluation-forms-list.component.scss'],
})
export class EvaluationFormsListComponent implements OnInit {
	forms: EvaluationForms = { docs: [], totalDocs: 0, limit: 0 };
	loading = false;
	pagination: Pagination = getPaginationInitials();
	searchQuery: any = {
		name: '',
	};
	alertMessage = '';
	alertType = ALERT_TYPES.SUCCESS;
	loaded = false;
	noResultsFound = false;
	canCreate = false;
	canUpdate = false;
	canDelete = false;

	constructor(
		private evaluationForms: EvaluationFormService,
		public modalService: NgbModal,
		public translateService: TranslateService,
		private router: Router,
		private currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {
		this.loading = true;
		this.getEvaluationFormsList();
		this.initRoles();
	}

	initRoles(): void {
		this.canCreate = this.currentUserService.hasPermission(ADMIN_ROLES.EVALUATION_FORM_CREATE);
		this.canUpdate = this.currentUserService.hasPermission(ADMIN_ROLES.EVALUATION_FORM_UPDATE);
		this.canDelete = this.currentUserService.hasPermission(ADMIN_ROLES.EVALUATION_FORM_DELETE);
	}

	getEvaluationFormsList(): void {
		this.evaluationForms.getAll({}).subscribe(
			(forms: EvaluationForms) => {
				this.setPagination(1, forms.totalDocs, forms.limit);
				this.loading = false;
				this.loaded = true;
				this.forms = forms;
				if (!this.forms.docs.length) {
					this.noResultsFound = true;
				} else {
					this.noResultsFound = false;
				}
			},
			() => {
				this.loaded = true;
				this.loading = false;
				this.alertType = ALERT_TYPES.ERROR;
				this.alertMessage = this.translateService.instant('settings.evaluation_form.loading_failed_message');
			},
		);
	}

	setPagination(page: number, collectionSize: number, pageSize: number): void {
		if (this.pagination) {
			this.pagination.page = page;
			this.pagination.collectionSize = collectionSize;
			this.pagination.pageSize = pageSize;
		} else {
			this.pagination = getPaginationInitials();
		}
	}
	onEdit(id: string): void {
		this.router.navigate([`admin/evaluation-form/update/${id}`]);
	}
	submitSearch($event: { query: any; filter: FilterStatusOptions }): void {
		this.loading = true;
		this.searchQuery.query = $event.query;
		this.searchQuery.status = $event.filter;
		this.evaluationForms.getAll({ name: $event.query, status: $event.filter }).subscribe((res: EvaluationForms) => {
			this.setPagination(1, res.totalDocs, res.limit);
			this.forms = res;
			if (!this.forms.docs.length) {
				this.noResultsFound = true;
			} else {
				this.noResultsFound = false;
			}

			this.loading = false;
		});
	}

	changePage(event: any): void {
		this.setPagination(event, this.pagination.collectionSize, this.pagination.pageSize);
		this.loading = true;
		this.evaluationForms.getAll({ page: event, name: this.searchQuery.name }).subscribe((res: EvaluationForms) => {
			this.forms = res;
			this.loading = false;
		});
	}
	deleteModal(form: EvaluationForm): void {
		const name = form.name;
		const modal = this.modalService.open(ModalComponent, { centered: true });

		modal.componentInstance.body = this.translateService.instant(
			'settings.evaluation_form.delete_form_modal_text',
			{
				form: name,
			},
		);

		modal.result
			.then(result => {
				if (result) {
					this.loading = true;
					this.evaluationForms.delete(form._id, form.deleted || false).subscribe(
						() => {
							this.alertMessage = this.translateService.instant(
								'settings.evaluation_form.delete_form_success',
								{ form: name },
							);
						},
						(error: HttpErrorResponse) => {
							this.loading = false;
							this.alertType = ALERT_TYPES.ERROR;
							this.alertMessage = error.error?.errors[0]?.msg;
						},
						() => {
							// TODO :: this is duplicated should be in method @abumusa
							this.evaluationForms.getAll({ page: 1 }).subscribe((res: EvaluationForms) => {
								this.setPagination(1, res.totalDocs, res.limit);
								this.forms = res;
							});
							this.loading = false;
						},
					);
				}
			})
			.catch(() => {})
			.finally();
	}
}
