import { Component, OnInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Survey, Surveys } from '@shared/models/survey.model';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { TranslateService } from '@ngx-translate/core';
import { ALERT_TYPES } from '@shared/components/alert/alert.component';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { SurveyService } from '../service/survey.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { FilterStatusOptions } from '@shared/models/dropdown-values.model';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { FormGroup } from '@angular/forms';
@Component({
	selector: 'hyr-survey-builder-list-list',
	templateUrl: './survey-builder-list.component.html',
	styleUrls: ['./survey-builder-list.component.scss'],
})
export class SurveyBuilderListComponent implements OnInit {
	forms: Surveys = { docs: [], totalDocs: 0, limit: 0 };
	isLoading = true;
	searchQuery: any = {
		name: '',
		status: '',
	};
	alertType = ALERT_TYPES.SUCCESS;
	loaded = false;
	noResultsFound = false;
	canCreate = false;
	canUpdate = false;
	canDelete = false;

	constructor(
		private surveyService: SurveyService,
		public modalService: NgbModal,
		public translateService: TranslateService,
		private router: Router,
		private currentUserService: CurrentUserService,
		private toastService: ToastService,
		private route: ActivatedRoute,
		public paginationService: PaginationService,
	) {}

	ngOnInit(): void {
		this.route.queryParamMap.subscribe((params: ParamMap) => {
			// read selected filter or search query from url if exist
			const queryParams = this.route.snapshot.queryParams;
			this.searchQuery = {
				status: queryParams?.filter || FilterStatusOptions.ACTIVE,
				name: queryParams?.term || '',
			};

			this.paginationService.pagination.page = +(params.get('page') || '1');
			this.getSurveysList();
		});
		this.initRoles();
	}

	initRoles(): void {
		this.canCreate = this.currentUserService.hasPermission(ADMIN_ROLES.SURVEY_CREATE);
		this.canUpdate = this.currentUserService.hasPermission(ADMIN_ROLES.SURVEY_UPDATE);
		this.canDelete = this.currentUserService.hasPermission(ADMIN_ROLES.SURVEY_DELETE);
	}

	getSurveysList(): void {
		this.surveyService
			.getAll({
				page: this.paginationService.pagination.page,
				status: this.searchQuery.status,
				name: this.searchQuery.name,
			})
			.subscribe(
				(forms: Surveys) => {
					this.paginationService.setPagination(
						this.paginationService.pagination.page,
						forms.totalDocs,
						forms.limit,
					);
					this.isLoading = false;
					this.loaded = true;
					this.forms = forms;
					this.noResultsFound = !this.forms.docs.length;
				},
				() => {
					this.loaded = true;
					this.isLoading = false;
					this.alertType = ALERT_TYPES.ERROR;
					this.toastService.show(this.translateService.instant('settings.survey.loading_failed_message'), {
						classname: 'bg-success text-light',
						delay: TOAST_DEFAULT_DELAY,
					});
				},
			);
	}

	onEdit(id: string): void {
		this.router.navigate([`admin/survey-builder/survey-builder-list/update/${id}`]);
	}

	changePage(event: any): void {
		this.paginationService.changePage(event);
		this.paginationService.updateURL();
	}

	deleteModal(form: Survey): void {
		const name = form.name;
		const modal = this.modalService.open(ModalComponent, { centered: true });

		modal.componentInstance.body = this.translateService.instant(
			form.deleted
				? 'settings.survey.restore_form_modal_text_confirm'
				: 'settings.survey.delete_form_modal_text_confirm',
			{
				form: name,
			},
		);
		modal.componentInstance.header = this.translateService.instant(
			form.deleted ? 'settings.dropdown_values.restore' : 'settings.dropdown_values.delete',
		);

		modal.result
			.then(result => {
				if (result) {
					this.isLoading = true;
					this.surveyService.delete(form._id, form.deleted || false).subscribe(
						() => {
							this.toastService.show(
								this.translateService.instant(
									form.deleted ? 'settings.restore_value_success' : 'settings.delete_value_success',
									{ value: form.name },
								),
								{ classname: 'bg-success text-light' },
							);
						},
						(error: HttpErrorResponse) => {
							this.isLoading = false;
							this.alertType = ALERT_TYPES.ERROR;
							this.toastService.show(error.error?.errors[0]?.msg, {
								classname: 'bg-success text-light',
							});
						},
						() => {
							this.getSurveysList();
						},
					);
				}
			})
			.catch(() => {})
			.finally();
	}

	createClicked(): void {
		this.router.navigate(['admin/survey-builder/survey-builder-list/create']);
	}

	reset($event: FormGroup): void {
		$event.reset();
		this.searchQuery.status = FilterStatusOptions.ACTIVE;
		this.router.navigate([], { queryParams: {} });
	}
}
