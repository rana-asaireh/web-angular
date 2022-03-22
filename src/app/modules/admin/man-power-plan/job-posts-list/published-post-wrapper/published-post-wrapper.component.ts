import { ChangeDetectorRef, Component, Input, OnInit } from '@angular/core';
import { JobPostListService } from '../job-post-list.service';
import { Pagination } from 'src/app/shared/models/pagination.model';
import { getPaginationInitials } from 'src/app/shared/constants';
import { ToastService } from 'src/app/shared/services/toast/toast.service';
import { TOAST_DEFAULT_DELAY } from 'src/app/shared/constants';
import { Observable } from 'rxjs';
import { TranslateService } from '@ngx-translate/core';
import { OrgStructure } from '@shared/models/org-structure';
import { FormGroup } from '@angular/forms';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { yearMonthDay } from '@shared/utilities/dates';
import { JobSeekerJobsService } from 'src/app/modules/job-seeker/jobs/job-seeker-jobs.service';
import { ProcessFiltersService } from '@shared/services/filters/process-filters.service';
import { FiltersSchemaService } from 'src/app/modules/job-seeker/jobs/all-jobs/filters-schema.service';
import { FilterAccordionSection } from '@shared/models/filterAccordionSection.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { scrollTo } from '@shared/utilities/scroll-to';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ActivatedRoute } from '@angular/router';

@Component({
	selector: 'hyr-published-post-wrapper',
	templateUrl: './published-post-wrapper.component.html',
	styleUrls: ['./published-post-wrapper.component.scss'],
})
export class PublishedPostWrapperComponent implements OnInit {
	@Input() events: Observable<void> | undefined;
	@Input() userOrgStructures: OrgStructure[] = [];
	@Input() websiteSettings!: WebsiteSettings;
	jobPostsList: any = {};
	filterSections: any[] = [];
	pagination: Pagination = getPaginationInitials();
	postCount = 0;
	statuses: any[] = [];
	reloadSubscription: any;
	filters = {};
	formGroup: FormGroup = new FormGroup({});
	params = [];
	selectedCheckboxes: any = {};
	reInitFilterCategoryList = false;

	constructor(
		private jobPostListService: JobPostListService,
		private toastService: ToastService,
		private translate: TranslateService,
		private modalService: NgbModal,
		private jobSeekerJobsService: JobSeekerJobsService,
		private filterService: FiltersSchemaService,
		private changeRef: ChangeDetectorRef,
		private processFilterService: ProcessFiltersService,
		private currentUserService: CurrentUserService,
		private activatedRoute: ActivatedRoute,
	) {}

	ngOnInit(): void {
		this.translate.getTranslation(this.currentUserService.getCurrentLanguage()).subscribe(() => {
			this.filterFormSubmitted({}, true);
			if (this.events) {
				this.filterSections = this.getFiltersSchema();
				this.reloadSubscription = this.events?.subscribe(() => this.filterFormSubmitted({}));
			}
		});
	}

	loadPublishedPosts(params = []): void {
		this.jobSeekerJobsService
			.getPublicJobsList({
				page: this.pagination.page,
				...params,
				...this.selectedCheckboxes,
				...this.activatedRoute?.snapshot?.queryParams,
				activity_status: 'published',
				sort: 'created_at:-1',
			})
			.subscribe((data: any) => {
				const response = this.processFilterService.parseResponse(
					{ data, page: this.pagination.page },
					this.filterSections,
				);
				this.jobPostsList = response.responseData;
				this.filters = response.filters;
				this.postCount = data?.hits?.total?.value;
				this.fillFilterSections();
				this.setPagination(this.pagination?.page, data?.hits?.total?.value, this.pagination.pageSize);
				scrollTo();
			});
	}

	fillFilterSections(): void {
		if (this.filters) {
			// make a copy of teh previous selected filters
			const preFilters = { ...this.formGroup.value };
			this.filterSections = this.filterService.getFilterFacets(this.filters, this.filterSections);
			// patch pre selected values
			this.processFilterService.patchPreviousFilters(
				this.formGroup,
				preFilters,
				this.filterSections,
				true,
				this.selectedCheckboxes,
			);
		}
	}

	changePage(event: any): void {
		this.setPagination(event, this.pagination.collectionSize, this.pagination.pageSize);
		this.loadPublishedPosts(this.params);
	}

	setPagination(page: number, collectionSize: number, pageSize: number): void {
		if (this.pagination) {
			this.pagination.page = page;
			this.pagination.collectionSize = collectionSize;
			this.pagination.pageSize = pageSize;
		}
	}

	// TODO:: to be enhanced on refactor
	reInitFilterCategory(): void {
		this.reInitFilterCategoryList = false;
		setTimeout(() => {
			this.reInitFilterCategoryList = true;
		});
	}

	queryParamsChanged(): void {
		this.loadPublishedPosts();
	}

	filterFormSubmitted(event: any, isOnLoad = false, reset = false): void {
		const formGroupValue = event?.formGroupValue || event;
		const filterSchema = [
			{
				name: 'org_structures',
				control: formGroupValue?.org_structure,
			},
			{
				name: 'availability_status',
				control: formGroupValue?.availability_status,
			},
			{
				name: 'job_type',
				control: formGroupValue?.job_type,
			},
			{
				name: 'sector',
				control: formGroupValue?.sector,
			},
			{
				name: 'functional_area',
				control: formGroupValue?.functional_area,
			},
			{
				name: 'by_user',
				control: formGroupValue?.by_user,
			},
			{
				name: 'term',
				control: formGroupValue?.query,
				single: true,
			},
			{
				name: 'date_published_from',
				control: yearMonthDay(formGroupValue?.date_published?.dateFrom),
				single: true,
			},
			{
				name: 'date_published_to',
				control: yearMonthDay(formGroupValue?.date_published?.dateTo),
				single: true,
			},
		];

		if (reset) {
			this.selectedCheckboxes = {};
			this.activatedRoute.snapshot.queryParams = {};
			this.formGroup.reset();
			this.processFilterService.resetUrlFilters(filterSchema);
			this.processFilterService.resetURLExceptActiveTab();
			// this.loadPublishedPosts();
		} else {
			this.selectedCheckboxes = event?.selectedCheckboxes ? event?.selectedCheckboxes : {};
			this.params = this.processFilterService.processFilters(
				filterSchema,
				isOnLoad,
				event?.selectedCheckboxes && !reset ? event.selectedCheckboxes : {},
			);
			this.loadPublishedPosts(this.params);
		}
	}

	getFiltersSchema(): FilterAccordionSection[] {
		this.changeRef.detectChanges();
		const filterSections: FilterAccordionSection[] = [
			{
				type: 'accordion',
				key: 'sector',
				title: this.translate.instant('man_power_plan.sectors'),
				dropDownChildren: true,
				children: [],
			},
			{
				type: 'accordion',
				key: 'functional_area',
				title: this.translate.instant('man_power_plan.functional_areas'),
				children: [],
				dropDownChildren: true,
			},
			{
				type: 'accordion',
				key: 'job_type',
				title: this.translate.instant('man_power_plan.job_types'),
				children: [],
				dropDownChildren: true,
			},
			{
				type: 'accordion',
				key: 'by_user',
				title: this.translate.instant('man_power_plan.by_users'),
				children: [],
				dropDownChildren: true,
			},
			{
				type: 'accordion',
				key: 'org_structure',
				title: this.translate.instant('man_power_plan.orgStructures'),
				children: [],
				scope: this.userOrgStructures,
				dropDownChildren: true,
			},
			{
				type: 'accordion',
				key: 'date_published',
				showSearchBar: false,
				children: [],
				title: this.translate.instant('man_power_plan.date_published'),
				isDateRange: true,
			},
			{
				type: 'accordion',
				key: 'availability_status',
				mapperKey: 'status',
				title: this.translate.instant('man_power_plan.status'),
				children: [],
				dropDownChildren: true,
			},
		];
		return filterSections;
	}

	deleteJobPostItem(jobPostId: string): void {
		const modalReference = this.modalService.open(ModalComponent);
		modalReference.componentInstance.header = this.translate.instant(
			'man_power_plan.delete_job_post_confirmation_title',
		);
		modalReference.componentInstance.body = this.translate.instant(
			'man_power_plan.delete_job_post_confirmation_body',
		);
		modalReference.result.then(
			() => {
				this.jobPostListService.deleteJobPost(jobPostId).subscribe(() => {
					this.toastService.show(this.translate.instant('man_power_plan.deleted_successfully'), {
						classname: 'bg-success text-light',
						delay: TOAST_DEFAULT_DELAY,
					});
					this.loadPublishedPosts();
				});
			},
			() => {},
		);
	}
}
