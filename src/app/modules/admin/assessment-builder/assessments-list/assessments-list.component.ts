import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { Assessment, AssessmentList } from '@shared/models/assessment.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { Subscription } from 'rxjs';
import { AssessmentsService } from '../services/assessments.service';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { Location } from '@angular/common';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';

@Component({
	selector: 'hyr-assessments-list',
	templateUrl: './assessments-list.component.html',
	styleUrls: ['./assessments-list.component.scss'],
})
export class AssessmentsListComponent implements OnInit, OnDestroy {
	canCreate = false;
	canEdit = false;
	canDelete = false;
	subScriptions: Subscription[] = [];
	assessmentList!: AssessmentList;
	filter: { query?: string; filter?: string } = {};

	constructor(
		private currentUserService: CurrentUserService,
		private assessmentService: AssessmentsService,
		private router: Router,
		private modalService: NgbModal,
		private translateService: TranslateService,
		private toastService: ToastService,
		private route: ActivatedRoute,
		private location: Location,
		public filtersV2Service: FiltersV2Service,
	) {}

	ngOnDestroy(): void {
		this.subScriptions.forEach(sub => {
			sub.unsubscribe();
		});
	}

	ngOnInit(): void {
		//read selected filter or search query from url if exist
		const queryParams = this.route.snapshot.queryParams;
		this.filter.filter = queryParams?.filter || 'Active';
		this.filter.query = queryParams?.query || '';

		this.route.paramMap.subscribe((params: ParamMap) => {
			const pageNum = Number(params?.get('page'));
			if (this.filtersV2Service.submitClicked) {
				this.filtersV2Service.pagination.page = 1;
				this.filtersV2Service.changePageInUrl(pageNum, 1);
				this.filtersV2Service.submitClicked = false;
			} else if (pageNum !== this.filtersV2Service.pagination.page && pageNum > 1) {
				this.filtersV2Service.pagination.page = pageNum;
			}
			this.getAssessments();
		});
		this.initRoles();
	}

	initRoles(): void {
		this.canCreate = this.currentUserService.hasPermission(ADMIN_ROLES.ASSESSMENTS_CREATE);
		this.canEdit = this.currentUserService.hasPermission(ADMIN_ROLES.ASSESSMENTS_UPDATE);
		this.canDelete = this.currentUserService.hasPermission(ADMIN_ROLES.ASSESSMENTS_DELETE);
	}

	getAssessments(): void {
		const subScription = this.assessmentService
			.getAssessments({
				page: this.filtersV2Service.pagination.page,
				...this.filter,
			})
			.subscribe((res: AssessmentList) => {
				this.assessmentList = res;
				this.filtersV2Service.setPagination(this.filtersV2Service.pagination.page, res.totalDocs, res.limit);
			});
		this.subScriptions.push(subScription);
	}

	openCreateNewAssessment(): void {
		this.router.navigate([`admin/assessment-builder/create`]);
	}

	updateAssessment(assessment: Assessment): void {
		this.router.navigate([`admin/assessment-builder/edit/${assessment._id}`]);
	}

	deleteAssessment(assessment: Assessment, deleted: boolean): void {
		const modalReference = this.modalService.open(ModalComponent, {
			ariaLabelledBy: 'modal-basic-title',
			centered: true,
		});
		modalReference.componentInstance.header = this.translateService.instant(
			!assessment.deleted
				? 'assessment_builder.delete_assessment_confirmation_title'
				: 'assessment_builder.restore_assessment_confirmation_title',
		);
		modalReference.componentInstance.body = this.translateService.instant(
			!assessment.deleted ? 'settings.delete_value_modal_text' : 'settings.restore_value_modal_text',
			{
				value: assessment.name,
			},
		);
		modalReference.result
			.then(() => {
				this.assessmentService.deleteAssessment(assessment?._id || '', deleted).subscribe(() => {
					this.toastService.show(
						this.translateService.instant(
							!assessment.deleted
								? 'assessment_builder.assessment_deleted_successfully'
								: 'assessment_builder.assessment_restored_successfully',
						),
						{
							classname: 'bg-success text-light',
							delay: TOAST_DEFAULT_DELAY,
						},
					);
					this.getAssessments();
				});
			})
			.catch(() => {});
	}

	changePage(event: any): void {
		this.filtersV2Service.changePage(event);
		this.getAssessments();
	}

	searchSubmitted($event: { query: string; filter: string }): void {
		this.location.go(this.router.url);
		this.filter = $event;
		this.changePage(1);
	}
}
