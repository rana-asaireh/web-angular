import { Component, OnInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { EvaluationForm, EvaluationForms } from '@shared/models/evaluation-forms.model';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { TranslateService } from '@ngx-translate/core';
import { ALERT_TYPES } from '@shared/components/alert/alert.component';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { EvaluationFormService } from '../service/evaluation-form.service';
import { FilterStatusOptions } from '@shared/models/user.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { ToastService } from '@shared/services/toast/toast.service';
import { PaginationService } from '@shared/components/pagination/pagination.service';

@Component({
	selector: 'hyr-evaluation-forms-list',
	templateUrl: './evaluation-forms-list.component.html',
	styleUrls: ['./evaluation-forms-list.component.scss'],
})
export class EvaluationFormsListComponent implements OnInit {
	forms!: EvaluationForms;
	loading = false;
	searchQuery: any = {
		name: '',
		status: FilterStatusOptions.ACTIVE,
	};
	alertMessage = '';
	alertType = ALERT_TYPES.SUCCESS;
	loaded = false;
	noResultsFound = false;
	canCreate = false;
	canUpdate = false;
	canDelete = false;
	noEvaluationForms = false;

	constructor(
		private evaluationForms: EvaluationFormService,
		public modalService: NgbModal,
		public translateService: TranslateService,
		private router: Router,
		private currentUserService: CurrentUserService,
		private toastService: ToastService,
		private route: ActivatedRoute,
		public paginationService: PaginationService,
	) {}

	ngOnInit(): void {
		this.loading = true;
		this.route.queryParamMap.subscribe((params: ParamMap) => {
			// read selected filter or search query from url if exist
			const queryParams = this.route.snapshot.queryParams;
			this.searchQuery = {
				status: queryParams?.filter || FilterStatusOptions.ACTIVE,
				name: queryParams?.query || '',
			};

			this.paginationService.pagination.page = +(params.get('page') || '1');
			this.getEvaluationFormsList();
		});
		this.initRoles();
	}

	initRoles(): void {
		this.canCreate = this.currentUserService.hasPermission(ADMIN_ROLES.EVALUATION_FORM_CREATE);
		this.canUpdate = this.currentUserService.hasPermission(ADMIN_ROLES.EVALUATION_FORM_UPDATE);
		this.canDelete = this.currentUserService.hasPermission(ADMIN_ROLES.EVALUATION_FORM_DELETE);
	}

	getEvaluationFormsList(): void {
		this.evaluationForms
			.getAll({
				page: this.paginationService.pagination.page,
				status: this.searchQuery.status,
				name: this.searchQuery.name || '',
			})
			.subscribe(
				(forms: EvaluationForms) => {
					this.paginationService.setPagination(
						this.paginationService.pagination.page,
						forms.totalDocs,
						forms.limit,
					);
					this.evaluationForms
						.getAll({
							page: this.paginationService.pagination.page,
							status: 'all',
							name: '',
						})
						.subscribe((items: EvaluationForms) => {
							this.noEvaluationForms = items?.totalDocs === 0;
							this.loading = false;
							this.loaded = true;
							this.forms = forms;
							this.noResultsFound = !forms?.docs || !forms?.docs?.length;
						}),
						() => {
							this.loaded = true;
							this.loading = false;
							this.alertType = ALERT_TYPES.ERROR;
							this.alertMessage = this.translateService.instant(
								'settings.evaluation_form.loading_failed_message',
							);
						};
				},
				() => {
					this.loaded = true;
					this.loading = false;
					this.alertType = ALERT_TYPES.ERROR;
					this.alertMessage = this.translateService.instant(
						'settings.evaluation_form.loading_failed_message',
					);
				},
			);
	}

	onEdit(id: string): void {
		this.router.navigate([`admin/evaluation-form/update/${id}`]);
	}

	changePage(event: any): void {
		this.paginationService.changePage(event);
		this.loading = true;
	}

	deleteModal(form: EvaluationForm): void {
		const name = form.name;
		const modal = this.modalService.open(ModalComponent, { centered: true });

		modal.componentInstance.body = this.translateService.instant(
			!form.deleted ? 'settings.delete_value_modal_text_confirm' : 'settings.restore_value_modal_text',

			{
				value: name,
			},
		);

		modal.result
			.then(result => {
				if (result) {
					this.loading = true;
					this.evaluationForms.delete(form._id, form.deleted || false).subscribe(
						() => {
							this.toastService.show(
								this.translateService.instant(
									form.deleted ? 'settings.restore_value_success' : 'settings.delete_value_success',
									{ value: form.name },
								),
								{ classname: 'bg-success text-light', delay: TOAST_DEFAULT_DELAY },
							);
						},
						() => {
							this.loading = false;
						},
						() => {
							this.getEvaluationFormsList();
							this.loading = false;
						},
					);
				}
			})
			.catch(() => {})
			.finally();
	}
}
