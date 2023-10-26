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
import { JOB_POST_GENERAL, TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { ToastService } from '@shared/services/toast/toast.service';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { FormGroup } from '@angular/forms';

@Component({
	selector: 'hyr-job-questions-builder-list',
	templateUrl: './job-questions-builder-list.component.html',
	styleUrls: ['./job-questions-builder-list.component.scss'],
})
export class JobQuestionsBuilderListComponent implements OnInit {
	jobQuestionGroupsList!: JobQuestions;
	searchQuery: any = {
		query: '',
	};
	isLoading = false;
	canCreate = false;
	canUpdate = false;
	canDelete = false;
	selectedFilter = FilterStatusOptions.ACTIVE;
	searchInputValue = '';

	constructor(
		public modalService: NgbModal,
		public translateService: TranslateService,
		private router: Router,
		private currentUserService: CurrentUserService,
		private jobQuestionsService: JobQuestionsService,
		private toastService: ToastService,
		private route: ActivatedRoute,
		public paginationService: PaginationService,
	) {}

	ngOnInit(): void {
		this.initRoles();
		this.route.queryParamMap.subscribe((params: ParamMap) => {
			// read selected filter or search query from url if exist
			const queryParams = this.route.snapshot.queryParams;
			this.selectedFilter = queryParams?.filter || FilterStatusOptions.ACTIVE;
			this.searchQuery = {
				query: queryParams?.term ? queryParams?.query : '',
				filter: this.selectedFilter,
			};
			this.searchInputValue = params.get(JOB_POST_GENERAL.TERM) || '';
			this.paginationService.pagination.page = +(params.get('page') || '1');
			this.getJobQuestionGroupsList(this.paginationService.pagination.page);
		});
	}

	initRoles(): void {
		this.canCreate = this.currentUserService.hasPermission(ADMIN_ROLES.QUESTIONNAIRE_CREATE);
		this.canUpdate = this.currentUserService.hasPermission(ADMIN_ROLES.QUESTIONNAIRE_UPDATE);
		this.canDelete = this.currentUserService.hasPermission(ADMIN_ROLES.QUESTIONNAIRE_DELETE);
	}

	getJobQuestionGroupsList(page: number = 1): void {
		this.isLoading = true;
		this.jobQuestionsService.getAll(page, this.searchQuery).subscribe(
			(data: JobQuestions) => {
				this.paginationService.setPagination(page, data.totalDocs, data.limit);
				this.jobQuestionGroupsList = data;
				this.isLoading = false;
			},
			() => {
				this.isLoading = false;
			},
		);
	}

	onUpdate(id: string): void {
		this.router.navigate([`admin/job-question-builder/update/${id}`]);
	}

	changePage(event: any): void {
		this.paginationService.changePage(event);
	}

	handleDeleteRestoreModal(form: JobQuestionsGroup): void {
		const modal = this.modalService.open(ModalComponent, { centered: true });
		modal.componentInstance.body = this.translateService.instant(
			!form.deleted ? 'settings.delete_value_modal_text_confirm' : 'settings.restore_value_modal_text',
			{
				value: form.name,
			},
		);

		modal.componentInstance.header = this.translateService.instant(
			!form.deleted ? 'settings.dropdown_values.delete' : 'settings.dropdown_values.restore',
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
							this.getJobQuestionGroupsList(this.paginationService.pagination.page);
						},
					);
				}
			})
			.catch(() => {})
			.finally();
	}

	reset($event: FormGroup): void {
		$event.reset();
		this.searchQuery.status = FilterStatusOptions.ACTIVE;
		this.router.navigate([], { queryParams: {} });
	}
}
