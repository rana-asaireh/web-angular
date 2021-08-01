import { Component, OnInit } from '@angular/core';
import { Pagination } from '@shared/models/pagination.model';
import { getPaginationInitials } from '@shared/constants';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { Router } from '@angular/router';
// import {CurrentUserService} from "@shared/services/current-user/current-user.service";
import { FilterStatusOptions } from '@shared/models/user.model';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { JobQuestionsService } from '../service/job-questions.service';
import { JobQuestions, JobQuestionsGroup } from '@shared/models/job-questions.model';

@Component({
	selector: 'hyr-job-questions-builder-list',
	templateUrl: './job-questions-builder-list.component.html',
	styleUrls: ['./job-questions-builder-list.component.scss'],
})
export class JobQuestionsBuilderListComponent implements OnInit {
	jobQuestionGroupsList: JobQuestions = { docs: [], limit: 0, totalDocs: 0, totalPages: 0 };
	loading = false;
	pagination: Pagination = getPaginationInitials();
	searchQuery: any = {
		name: '',
	};

	loaded = false;
	noResultsFound = false;
	/// TODO:: Make them false
	canCreate = true;
	canUpdate = true;
	canDelete = true;
	selectedFilter = FilterStatusOptions.ACTIVE;

	constructor(
		public modalService: NgbModal,
		public translateService: TranslateService,
		private router: Router,
		private jobQuestionsService: JobQuestionsService,
	) // private currentUserService: CurrentUserService,
	{}

	ngOnInit(): void {
		this.loading = true;
		this.initRoles();
		this.getJobQuestionGroupsList();
	}

	initRoles(): void {
		// TODO :: implement permessions
		// this.canCreate = this.currentUserService.hasPermission(ADMIN_ROLES.EVALUATION_FORM_CREATE);
		// this.canUpdate = this.currentUserService.hasPermission(ADMIN_ROLES.EVALUATION_FORM_UPDATE);
		// this.canDelete = this.currentUserService.hasPermission(ADMIN_ROLES.EVALUATION_FORM_DELETE);
	}

	getJobQuestionGroupsList(
		page: number = 1,
		searchQuery: any = { query: '', filter: FilterStatusOptions.ACTIVE },
	): void {
		console.log(this.selectedFilter);
		console.log(searchQuery);
		// TODO:: check pagaination
		this.jobQuestionsService.getAll(page, searchQuery).subscribe(
			(data: JobQuestions) => {
				console.log(data);
				// this.setPagination(1, forms.totalDocs, forms.limit);
				this.loading = false;
				this.loaded = true;
				this.jobQuestionGroupsList = data;
			},
			() => {
				this.loaded = true;
				this.loading = false;
			},
		);
	}

	setPagination(page: number, collectionSize: number, pageSize: number): void {
		if (this.pagination) {
			this.pagination.page = page;
			this.pagination.collectionSize = collectionSize;
			this.pagination.pageSize = pageSize;
		}
	}

	onEdit(id: string): void {
		this.router.navigate([`admin/job-question-builder/update/${id}`]);
	}

	submitSearch($event: { query: any; filter: FilterStatusOptions }): void {
		this.loading = true;
		this.searchQuery.query = $event.query;
		this.searchQuery.filter = $event.filter;

		console.log(this.searchQuery);
		this.getJobQuestionGroupsList(1, this.searchQuery);
	}

	changePage(event: any): void {
		this.setPagination(event, this.pagination.collectionSize, this.pagination.pageSize);
		this.loading = true;
		this.getJobQuestionGroupsList(event.page, this.searchQuery);
	}

	deleteModal(form: JobQuestionsGroup): void {
		console.log(form);
		const modal = this.modalService.open(ModalComponent, { centered: true });
		modal.componentInstance.body = this.translateService.instant(
			'settings.job_questions.delete_questions_group_modal_text',
			{
				group_name: form.name,
			},
		);

		modal.result
			.then(result => {
				if (result) {
					this.loading = true;
					this.jobQuestionsService.delete(form._id, form.deleted).subscribe(
						() => {},
						() => {
							this.loading = false;
						},
						() => {
							this.getJobQuestionGroupsList();
						},
					);
				}
			})
			.catch(() => {})
			.finally();
	}
}
