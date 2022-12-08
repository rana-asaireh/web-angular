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
import { Location } from '@angular/common';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';
@Component({
	selector: 'hyr-survey-builder-list-list',
	templateUrl: './survey-builder-list.component.html',
	styleUrls: ['./survey-builder-list.component.scss'],
})
export class SurveyBuilderListComponent implements OnInit {
	forms: Surveys = { docs: [], totalDocs: 0, limit: 0 };
	loading = false;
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
		private location: Location,
		public filtersV2Service: FiltersV2Service,
	) {}

	ngOnInit(): void {
		//read selected filter or search query from url if exist
		const queryParams = this.route.snapshot.queryParams;
		this.searchQuery.status = queryParams?.filter || 'Active';
		this.searchQuery.name = queryParams?.query || '';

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
			.getAll({ page: this.filtersV2Service.pagination.page, status: this.searchQuery.status })
			.subscribe(
				(forms: Surveys) => {
					this.filtersV2Service.setPagination(
						this.filtersV2Service.pagination.page,
						forms.totalDocs,
						forms.limit,
					);
					this.loading = false;
					this.loaded = true;
					this.forms = forms;
					this.noResultsFound = !this.forms.docs.length;
				},
				() => {
					this.loaded = true;
					this.loading = false;
					this.alertType = ALERT_TYPES.ERROR;
					this.toastService.show(this.translateService.instant('settings.survey.loading_failed_message'), {
						classname: 'bg-success text-light',
						delay: TOAST_DEFAULT_DELAY,
					});
				},
			);
	}

	onEdit(id: string): void {
		this.router.navigate([`admin/survey-builder/update/${id}`]);
	}
	submitSearch($event: any): void {
		this.loading = true;
		this.location.go(this.router.url);
		this.searchQuery.query = $event.query;
		this.searchQuery.status = $event.filter;
		this.changePage(1);
	}

	changePage(event: any): void {
		this.filtersV2Service.changePage(event);
		this.loading = true;
		this.getSurveysList();
	}

	deleteModal(form: Survey): void {
		const name = form.name;
		const modal = this.modalService.open(ModalComponent, { centered: true });

		modal.componentInstance.body = this.translateService.instant('settings.survey.delete_form_modal_text', {
			form: name,
		});

		modal.result
			.then(result => {
				if (result) {
					this.loading = true;
					this.surveyService.delete(form._id, form.deleted || false).subscribe(
						() => {
							this.toastService.show(
								this.translateService.instant(
									form.deleted ? 'settings.restore_value_success' : 'settings.delete_value_success',
									{ value: form.name },
								),
								{ classname: 'bg-success text-light', delay: TOAST_DEFAULT_DELAY },
							);
						},
						(error: HttpErrorResponse) => {
							this.loading = false;
							this.alertType = ALERT_TYPES.ERROR;
							this.toastService.show(error.error?.errors[0]?.msg, {
								classname: 'bg-success text-light',
								delay: TOAST_DEFAULT_DELAY,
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
}
