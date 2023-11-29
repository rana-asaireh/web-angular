import { Component, OnInit, ViewChild } from '@angular/core';
import { ToastService } from 'src/app/shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { FormGroup } from '@angular/forms';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { JobSeekerJobsService } from 'src/app/modules/job-seeker/jobs/job-seeker-jobs.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { JOB_POST_GENERAL } from '@shared/constants/general';
import { JobPostListService } from 'src/app/modules/admin/man-power-plan/job-posts-list/job-post-list.service';
import { ElasticResponse } from '@shared/models/elastic.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { jobsPublishedSchema } from '@v2/search/schemas/jobs-published-schema';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';
import { scrollTo } from '@shared/utilities/scroll-to';
import { SearchSchemaBuilderComponent } from '@v2/search/components/search-schema-builder/search-schema-builder.component';

@Component({
	selector: 'hyr-published-post-wrapper-v2',
	templateUrl: './published-post-wrapper-v2.component.html',
	styleUrls: ['./published-post-wrapper-v2.component.scss'],
})
export class PublishedPostWrapperV2Component implements OnInit {
	@ViewChild('publishedPostFilterBuilder') publishedPostFilterBuilder!: SearchSchemaBuilderComponent;
	websiteSettings!: WebsiteSettings;
	jobPostsList: any;
	postCount = 0;
	params = [];
	searchData!: ElasticResponse;
	withDynamicFilter = false;
	isFilterShown = false;
	offcanvasSchema = { title: 'others.side_filter_new' };
	jobsPublishedSchema = [...jobsPublishedSchema];
	searchInputValue = '';

	constructor(
		private jobPostListService: JobPostListService,
		private toastService: ToastService,
		private translate: TranslateService,
		private modalService: NgbModal,
		private jobSeekerJobsService: JobSeekerJobsService,
		private activatedRoute: ActivatedRoute,
		public paginationService: PaginationService,
		public filtersV2Service: FiltersV2Service,
		private websiteSettingsService: WebsiteSettingsService,
	) {}

	ngOnInit(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe(data => {
			this.websiteSettings = data;
		});

		this.activatedRoute.queryParamMap.subscribe((params: ParamMap) => {
			this.paginationService.pagination.page = +(params.get('page') || '1');
			this.searchInputValue = params.get(JOB_POST_GENERAL.TERM) || '';
			this.loadPublishedPosts();
		});
	}

	loadPublishedPosts(params = []): void {
		this.jobSeekerJobsService
			.getPublicJobsList({
				page: this.paginationService.pagination.page,
				...params,
				...this.activatedRoute?.snapshot?.queryParams,
				activity_status: JOB_POST_GENERAL.PUBLISHED,
				sort: JOB_POST_GENERAL.CREATED_AT,
			})
			.subscribe((data: any) => {
				this.searchData = data;
				this.filtersV2Service.allAggregations = data?.all_aggregations;
				this.jobPostsList = this.filtersV2Service.formatElasticHits(data.hits);
				this.postCount = data?.hits?.total?.value;
				this.paginationService.setPagination(
					this.paginationService.pagination?.page,
					data?.hits?.total?.value,
					this.paginationService.pagination.pageSize,
				);
				if (this.activatedRoute?.snapshot?.queryParams?.scrollTop) {
					scrollTo();
					this.filtersV2Service.deleteQueryParamWithRemoveFromBrowserHistory('scrollTop');
				}
			});
	}

	reset(event: FormGroup): void {
		this.filtersV2Service.resetFilters(event);
		this.publishedPostFilterBuilder.reset();
		if (!this.filtersV2Service.checkEmptyRoutes()) {
			this.loadPublishedPosts();
		}
	}

	changePage(event: number): void {
		this.paginationService.changePage(event);
		scrollTo();
	}

	deleteJobPostItem(jobPostId: string): void {
		const modalReference = this.modalService.open(ModalComponent, { centered: true });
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
					});
					this.loadPublishedPosts();
				});
			},
			() => {},
		);
	}
}
