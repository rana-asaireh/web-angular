import { Component, OnInit } from '@angular/core';
import { ToastService } from 'src/app/shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { FormControl, FormGroup } from '@angular/forms';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { JobSeekerJobsService } from 'src/app/modules/job-seeker/jobs/job-seeker-jobs.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { ActivatedRoute } from '@angular/router';
import { JOB_POST_GENERAL } from '@shared/constants/general';
import { JobPostListService } from 'src/app/modules/admin/man-power-plan/job-posts-list/job-post-list.service';
import { ElasticResponse } from '@shared/models/elastic.model';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { jobsPublishedSchema } from '@v2/search/schemas/jobs-published-schema';
import { CONTROLLER_TYPES } from '@shared/constants/inputs';
import { InputBase } from '@shared/components/form-inputs/input-base';

@Component({
	selector: 'hyr-published-post-wrapper-v2',
	templateUrl: './published-post-wrapper-v2.component.html',
	styleUrls: ['./published-post-wrapper-v2.component.scss'],
})
export class PublishedPostWrapperV2Component implements OnInit {
	websiteSettings!: WebsiteSettings;
	jobPostsList: any = {};
	postCount = 0;
	params = [];
	searchData!: ElasticResponse;
	withDynamicFilter = false;
	jobsPublishedSchema = jobsPublishedSchema;
	isFilterShown = false;
	offcanvasSchema = { title: 'others.side_filter' };
	inputSchema: InputBase = {
		value: '',
		controlType: CONTROLLER_TYPES.TEXTBOX,
		key: JOB_POST_GENERAL.TERM,
		label: '',
		placeholder: 'fields_list.search',
		validation: {},
		type: '',
		options: [],
		config: {},
	};

	searchInputFormGroup = new FormGroup({
		term: new FormControl(''),
	});

	searchInputValue = '';

	constructor(
		private jobPostListService: JobPostListService,
		private toastService: ToastService,
		private translate: TranslateService,
		private modalService: NgbModal,
		private jobSeekerJobsService: JobSeekerJobsService,
		private activatedRoute: ActivatedRoute,
		public filtersV2Service: FiltersV2Service,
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
				page: this.filtersV2Service.pagination.page,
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
				this.filtersV2Service.setPagination(
					this.filtersV2Service.pagination?.page,
					data?.hits?.total?.value,
					this.filtersV2Service.pagination.pageSize,
				);
			});
	}

	reset(event: FormGroup): void {
		this.filtersV2Service.resetFilters(event);
	}

	changePage(event: number): void {
		this.filtersV2Service.changePage(event);
		this.loadPublishedPosts(this.params);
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

	searchSubmit(event: FormGroup): void {
		if (!this.searchInputValue || this.searchInputValue === '') {
			this.filtersV2Service.submitSearch({ key: 'q', value: 1 });
		}
		this.filtersV2Service.submitSearch({ key: JOB_POST_GENERAL.TERM, value: event?.value?.term });
	}
}
