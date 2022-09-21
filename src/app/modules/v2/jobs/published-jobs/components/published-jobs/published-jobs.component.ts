import { Component, Input, OnInit } from '@angular/core';
import { Pagination } from 'src/app/shared/models/pagination.model';
import { ToastService } from 'src/app/shared/services/toast/toast.service';
import { Observable } from 'rxjs';
import { TranslateService } from '@ngx-translate/core';
import { OrgStructure } from '@shared/models/org-structure';
import { FormGroup } from '@angular/forms';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { JobSeekerJobsService } from 'src/app/modules/job-seeker/jobs/job-seeker-jobs.service';
import { ProcessFiltersService } from '@shared/services/filters/process-filters.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { ActivatedRoute, Router } from '@angular/router';
import { getPaginationInitials, TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { JobPostListService } from 'src/app/modules/admin/man-power-plan/job-posts-list/job-post-list.service';
import { ElasticResponse } from '@shared/models/elastic.model';
import { jobsPublishedSchema } from '../../../schemas/jobs-published-schema';
import { DynamicFiltersV2Service } from 'src/app/modules/v2/search/services/dynamic-filters-v2.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
@Component({
	selector: 'hyr-published-jobs',
	templateUrl: './published-jobs.component.html',
	styleUrls: ['./published-jobs.component.scss'],
})
export class PublishedJobsComponent implements OnInit {
	@Input() events: Observable<void> | undefined;
	@Input() userOrgStructures: OrgStructure[] = [];
	//@Input() websiteSettings!: WebsiteSettings;
	websiteSettings!: WebsiteSettings;
	jobPostsList: any = {};
	filterSections: any[] = [];
	pagination: Pagination = getPaginationInitials();
	postCount = 0;
	statuses: any[] = [];
	params = [];
	searchData!: ElasticResponse;
	withDynamicFilter = false;
	jobsPublishedSchema = jobsPublishedSchema;

	constructor(
		private jobPostListService: JobPostListService,
		private toastService: ToastService,
		private translate: TranslateService,
		private modalService: NgbModal,
		private jobSeekerJobsService: JobSeekerJobsService,
		private processFilterService: ProcessFiltersService,
		private activatedRoute: ActivatedRoute,
		private dynamicFilterService: DynamicFiltersV2Service,
		private router: Router,
		private websiteSettingsService: WebsiteSettingsService,
	) {}

	ngOnInit(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe(data => {
			this.websiteSettings = data;
		});
		this.activatedRoute.queryParams.subscribe(p => {
			this.activatedRoute.snapshot.queryParams = p;
			this.loadPublishedPosts();
		});
	}

	loadPublishedPosts(params = []): void {
		if (this.activatedRoute?.snapshot?.queryParams?.term) {
			this.pagination.page = 1;
		}
		this.jobSeekerJobsService
			.getPublicJobsList({
				page: this.pagination.page,
				...params,
				...this.activatedRoute?.snapshot?.queryParams,
				activity_status: 'published',
				sort: 'created_at:-1',
			})
			.subscribe((data: any) => {
				const response = this.processFilterService.parseResponse(
					{ data, page: this.pagination.page },
					this.filterSections,
				);
				this.searchData = JSON.parse(JSON.stringify(data));
				this.dynamicFilterService.setCachedAggregations(data?.all_aggregations);
				this.jobPostsList = response.responseData;
				this.postCount = data?.hits?.total?.value;
				this.setPagination(this.pagination?.page, data?.hits?.total?.value, this.pagination.pageSize);
			});
	}

	reset(event: FormGroup) {
		event.reset();
		this.dynamicFilterService.setLatestActiveFilter('');
		const resetUrlParams = {};
		Object.keys(this.activatedRoute.snapshot.queryParams).map(param => {
			resetUrlParams[param] = null;
		});
		this.router.navigate([], {
			relativeTo: this.activatedRoute,
			queryParams: resetUrlParams,
			queryParamsHandling: 'merge',
			skipLocationChange: false,
			replaceUrl: true,
		});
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
