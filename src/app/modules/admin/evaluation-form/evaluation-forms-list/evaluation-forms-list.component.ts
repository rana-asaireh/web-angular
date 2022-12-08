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
import { Location } from '@angular/common';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';

@Component({
	selector: 'hyr-evaluation-forms-list',
	templateUrl: './evaluation-forms-list.component.html',
	styleUrls: ['./evaluation-forms-list.component.scss'],
})
export class EvaluationFormsListComponent implements OnInit {
	forms: EvaluationForms = { docs: [], totalDocs: 0, limit: 0 };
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

	constructor(
		private evaluationForms: EvaluationFormService,
		public modalService: NgbModal,
		public translateService: TranslateService,
		private router: Router,
		private currentUserService: CurrentUserService,
		private toastService: ToastService,
		private route: ActivatedRoute,
		private location: Location,
		public filtersV2Service: FiltersV2Service,
	) {}

	ngOnInit(): void {
		//read selected filter or search query from url if exist
		const queryParams = this.route.snapshot.queryParams;
		this.searchQuery.status = queryParams?.filter || FilterStatusOptions.ACTIVE;
		this.searchQuery.name = queryParams?.query;

		this.loading = true;
		this.route.paramMap.subscribe((params: ParamMap) => {
			const pageNum = Number(params?.get('page'));
			if (this.filtersV2Service.submitClicked) {
				this.filtersV2Service.pagination.page = 1;
				this.filtersV2Service.changePageInUrl(pageNum, 1);
				this.filtersV2Service.submitClicked = false;
			} else if (pageNum !== this.filtersV2Service.pagination.page && pageNum > 1) {
				this.filtersV2Service.pagination.page = pageNum;
			}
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
				page: this.filtersV2Service.pagination.page,
				status: this.searchQuery.status,
				name: this.searchQuery.name || '',
			})
			.subscribe(
				(forms: EvaluationForms) => {
					this.filtersV2Service.setPagination(1, forms.totalDocs, forms.limit);
					this.loading = false;
					this.loaded = true;
					this.forms = forms;
					this.noResultsFound = !this.forms.docs.length;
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
	submitSearch($event: { query: any; filter: FilterStatusOptions }): void {
		this.location.go(this.router.url);
		this.loading = true;
		this.searchQuery.query = $event.query;
		this.searchQuery.status = $event.filter;
		this.changePage(1);
	}

	changePage(event: any): void {
		this.filtersV2Service.changePage(event);
		this.loading = true;
		this.getEvaluationFormsList();
	}

	deleteModal(form: EvaluationForm): void {
		const name = form.name;
		const modal = this.modalService.open(ModalComponent, { centered: true });

		modal.componentInstance.body = this.translateService.instant(
			!form.deleted ? 'settings.delete_value_modal_text' : 'settings.restore_value_modal_text',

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
							// TODO :: this is duplicated should be in method @abumusa
							this.evaluationForms.getAll({ page: 1 }).subscribe((res: EvaluationForms) => {
								this.filtersV2Service.setPagination(1, res.totalDocs, res.limit);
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
