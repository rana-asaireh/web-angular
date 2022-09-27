import { Component, OnInit } from '@angular/core';
import { ToastService } from 'src/app/shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { FormGroup } from '@angular/forms';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { JobSeekerJobsService } from 'src/app/modules/job-seeker/jobs/job-seeker-jobs.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { ActivatedRoute } from '@angular/router';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { JobPostListService } from 'src/app/modules/admin/man-power-plan/job-posts-list/job-post-list.service';
import { ElasticResponse } from '@shared/models/elastic.model';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { jobsPublishedSchema } from '@v2/search/schemas/jobs-published-schema';

@Component({
	selector: 'hyr-published-jobs-v2',
	templateUrl: './published-jobs-v2.component.html',
	styleUrls: ['./published-jobs-v2.component.scss'],
})
export class PublishedJobsV2Component implements OnInit {
	websiteSettings!: WebsiteSettings;
	jobPostsList: any = {};
	filterSections: any[] = [];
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
		private activatedRoute: ActivatedRoute,
		public dynamicFilterService: FiltersV2Service,
		private websiteSettingsService: WebsiteSettingsService,
	) {}

	ngOnInit(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe(data => {
			this.websiteSettings = data;
		});
		this.activatedRoute.queryParams.subscribe(_ => {
			this.loadPublishedPosts();
		});
	}

	loadPublishedPosts(params = []): void {
		this.jobSeekerJobsService
			.getPublicJobsList({
				page: this.dynamicFilterService.pagination.page,
				...params,
				...this.activatedRoute?.snapshot?.queryParams,
				activity_status: 'published',
				sort: 'created_at:-1',
			})
			.subscribe((data: any) => {
				this.searchData = data;
				this.dynamicFilterService.allAggregations = data?.all_aggregations;
				this.jobPostsList = this.dynamicFilterService.formatElasticHits(data.hits);
				this.postCount = data?.hits?.total?.value;
				this.dynamicFilterService.setPagination(
					this.dynamicFilterService.pagination?.page,
					data?.hits?.total?.value,
					this.dynamicFilterService.pagination.pageSize,
				);
			});
	}

	reset(event: FormGroup): void {
		this.dynamicFilterService.resetFilters(event);
	}

	changePage(event: number): void {
		this.dynamicFilterService.changePage(event);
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
