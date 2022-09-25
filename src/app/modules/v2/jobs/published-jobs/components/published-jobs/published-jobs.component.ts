import { Component, OnInit } from '@angular/core';
import { ToastService } from 'src/app/shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { FormGroup } from '@angular/forms';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { JobSeekerJobsService } from 'src/app/modules/job-seeker/jobs/job-seeker-jobs.service';
import { ProcessFiltersService } from '@shared/services/filters/process-filters.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { ActivatedRoute } from '@angular/router';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { JobPostListService } from 'src/app/modules/admin/man-power-plan/job-posts-list/job-post-list.service';
import { ElasticResponse } from '@shared/models/elastic.model';
import { DynamicFiltersV2Service } from '@v2/search/services/dynamic-filters-v2.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { jobsPublishedSchema } from '@v2/search/schemas/jobs-published-schema';
import { SharedV2Service } from '@v2/search/services/shared-v2.service';
@Component({
	selector: 'hyr-published-jobs',
	templateUrl: './published-jobs.component.html',
	styleUrls: ['./published-jobs.component.scss'],
})
export class PublishedJobsComponent implements OnInit {
	websiteSettings!: WebsiteSettings;
	jobPostsList: any = {};
	filterSections: any[] = [];
	postCount = 0;
	statuses: any[] = [];
	params = [];
	searchData!: ElasticResponse;
	withDynamicFilter = false;
	jobsPublishedSchema = jobsPublishedSchema;
	isPageResetToOne = false;

	constructor(
		private jobPostListService: JobPostListService,
		private toastService: ToastService,
		private translate: TranslateService,
		private modalService: NgbModal,
		private jobSeekerJobsService: JobSeekerJobsService,
		private processFilterService: ProcessFiltersService,
		private activatedRoute: ActivatedRoute,
		private dynamicFilterService: DynamicFiltersV2Service,
		private websiteSettingsService: WebsiteSettingsService,
		public sharedV2Service: SharedV2Service,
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
		this.jobSeekerJobsService
			.getPublicJobsList({
				page: this.sharedV2Service.pagination.page,
				...params,
				...this.activatedRoute?.snapshot?.queryParams,
				activity_status: 'published',
				sort: 'created_at:-1',
			})
			.subscribe((data: any) => {
				const response = this.processFilterService.parseResponse(
					{ data, page: this.sharedV2Service.pagination.page },
					this.filterSections,
				);
				this.searchData = JSON.parse(JSON.stringify(data));
				this.dynamicFilterService.allAggregations = data?.all_aggregations;
				this.jobPostsList = response.responseData;
				this.postCount = data?.hits?.total?.value;
				this.sharedV2Service.setPagination(
					this.sharedV2Service.pagination?.page,
					data?.hits?.total?.value,
					this.sharedV2Service.pagination.pageSize,
				);
			});
	}

	reset(event: FormGroup): void {
		this.sharedV2Service.reset(event);
	}

	changePage(event: number): void {
		this.sharedV2Service.changePage(event);
		this.loadPublishedPosts(this.params);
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
