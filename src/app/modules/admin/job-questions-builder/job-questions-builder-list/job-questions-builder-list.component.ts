import { Component, OnInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { FilterStatusOptions } from '@shared/models/user.model';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { JobQuestionsService } from '../service/job-questions.service';
import { JobQuestions, JobQuestionsGroup } from '@shared/models/job-questions.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { ToastService } from '@shared/services/toast/toast.service';
import { Location } from '@angular/common';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';

@Component({
	selector: 'hyr-job-questions-builder-list',
	templateUrl: './job-questions-builder-list.component.html',
	styleUrls: ['./job-questions-builder-list.component.scss'],
})
export class JobQuestionsBuilderListComponent implements OnInit {
	jobQuestionGroupsList: JobQuestions = { docs: [], limit: 0, totalDocs: 0, totalPages: 0 };
	searchQuery: any = {
		query: '',
	};
	loaded = false;
	canCreate = false;
	canUpdate = false;
	canDelete = false;
	selectedFilter = FilterStatusOptions.ACTIVE;

	constructor(
		public modalService: NgbModal,
		public translateService: TranslateService,
		private router: Router,
		private currentUserService: CurrentUserService,
		private jobQuestionsService: JobQuestionsService,
		private toastService: ToastService,
		private route: ActivatedRoute,
		private location: Location,
		public filtersV2Service: FiltersV2Service,
	) {}

	ngOnInit(): void {
		//read selected filter or search query from url if exist
		const queryParams = this.route.snapshot.queryParams;
		this.selectedFilter = queryParams?.filter || FilterStatusOptions.ACTIVE;
		this.searchQuery.query = queryParams?.query;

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
			this.getJobQuestionGroupsList(this.filtersV2Service.pagination.page);
		});
	}

	initRoles(): void {
		this.canCreate = this.currentUserService.hasPermission(ADMIN_ROLES.QUESTIONNAIRE_CREATE);
		this.canUpdate = this.currentUserService.hasPermission(ADMIN_ROLES.QUESTIONNAIRE_UPDATE);
		this.canDelete = this.currentUserService.hasPermission(ADMIN_ROLES.QUESTIONNAIRE_DELETE);
	}

	getJobQuestionGroupsList(
		page: number = 1,
		searchQuery: any = { query: '', filter: FilterStatusOptions.ACTIVE },
	): void {
		this.jobQuestionsService.getAll(page, searchQuery).subscribe(
			(data: JobQuestions) => {
				this.filtersV2Service.setPagination(page, data.totalDocs, data.limit);
				this.loaded = true;
				this.jobQuestionGroupsList = data;
			},
			() => {
				this.loaded = true;
			},
		);
	}

	onEdit(id: string): void {
		this.router.navigate([`admin/job-question-builder/update/${id}`]);
	}

	submitSearch($event: { query: any; filter: FilterStatusOptions }): void {
		this.location.go(this.router.url);
		this.searchQuery.query = $event.query;
		this.searchQuery.filter = $event.filter;
		this.changePage(1);
	}

	changePage(event: any): void {
		this.filtersV2Service.changePage(event);
		this.getJobQuestionGroupsList(event, this.searchQuery);
	}

	deleteModal(form: JobQuestionsGroup): void {
		const modal = this.modalService.open(ModalComponent, { centered: true });
		modal.componentInstance.body = this.translateService.instant(
			!form.deleted ? 'settings.delete_value_modal_text' : 'settings.restore_value_modal_text',
			{
				value: form.name,
			},
		);

		modal.result
			.then(result => {
				if (result) {
					this.jobQuestionsService.delete(form._id, form.deleted).subscribe(
						() => {
							this.toastService.show(
								this.translateService.instant(
									form.deleted ? 'settings.restore_value_success' : 'settings.delete_value_success',
									{ value: form.name },
								),
								{ classname: 'bg-success text-light', delay: TOAST_DEFAULT_DELAY },
							);
						},
						() => {},
						() => {
							this.getJobQuestionGroupsList(1, this.searchQuery);
						},
					);
				}
			})
			.catch(() => {})
			.finally();
	}
}
