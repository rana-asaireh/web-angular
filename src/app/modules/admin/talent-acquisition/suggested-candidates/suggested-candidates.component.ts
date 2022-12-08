import { Component, OnInit } from '@angular/core';
import { Location } from '@angular/common';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { JobPostSubmitService } from '../../man-power-plan/job-posts-list/job-submit/job-post-submit.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { TalentAcquisitionService } from '../services/talent-acquisition.service';
import { SuggestedCandidates } from '@shared/models/suggested-candidates.model';
import { Pagination } from '@shared/models/pagination.model';
import { JobSeeker } from '@shared/models/applicant';
import { CandidateSearchService } from '../candidate-search/services/candidate-search.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TagsService } from 'src/app/modules/job-seeker/profile/profile-components/tags/services/tags.service';
import { getPaginationInitials, TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';

@Component({
	selector: 'hyr-suggested-candidates',
	templateUrl: './suggested-candidates.component.html',
	styleUrls: ['./suggested-candidates.component.scss'],
})
export class SuggestedCandidatesComponent implements OnInit {
	jobId = '';
	jobTitle = '';
	currency = '';
	suggestedCandidates!: SuggestedCandidates;
	pagination: Pagination = getPaginationInitials();

	constructor(
		private location: Location,
		private route: ActivatedRoute,
		private jobPostSubmitService: JobPostSubmitService,
		private websiteSettingsService: WebsiteSettingsService,
		private talentAcquisitionService: TalentAcquisitionService,
		private candidateSearchService: CandidateSearchService,
		private toastService: ToastService,
		public modalService: NgbModal,
		private tagsService: TagsService,
		private filtersV2Service: FiltersV2Service,
	) {}

	ngOnInit(): void {
		this.route.paramMap.subscribe((params: ParamMap) => {
			this.jobId = params.get('jobId') as string;
			const pageNum = Number(params?.get('page'));
			if (this.filtersV2Service.submitClicked) {
				this.filtersV2Service.pagination.page = 1;
				this.filtersV2Service.changePageInUrl(pageNum, 1);
				this.filtersV2Service.submitClicked = false;
			} else if (pageNum !== this.pagination.page && pageNum > 1) {
				this.pagination.page = pageNum;
			}
			this.jobPostSubmitService.getJobPost(this.jobId).subscribe(response => {
				this.jobTitle = response.basic_details.title;
			});
			this.getSuggestedCandidates(this.jobId, this.pagination.page);
		});
		this.websiteSettingsService.websiteSettingsObservable$.subscribe((settings: WebsiteSettings) => {
			this.currency = settings.default_currency;
		});
	}

	goBack(): void {
		this.location.back();
	}

	getSuggestedCandidates(jobId: string, page = 1): void {
		this.talentAcquisitionService.getSuggestedCandidates(jobId, page).subscribe(response => {
			this.suggestedCandidates = response;
			this.setPagination(response.page || 1, response.totalDocs || 0, response.limit || 10);
		});
	}

	setPagination(page: number, collectionSize: number, pageSize: number): void {
		this.pagination.page = page;
		this.pagination.collectionSize = collectionSize;
		this.pagination.pageSize = pageSize;
	}

	changePage(event: any): void {
		this.setPagination(event, this.pagination.collectionSize, this.pagination.pageSize);
		this.getSuggestedCandidates(this.jobId, this.pagination.page);
	}

	addTags(event: any, jobseeker: JobSeeker): void {
		const tags = this.tagsService.concatenateTags(event, jobseeker);
		this.submitTags(tags, jobseeker._id);
	}

	submitTags(tags: any, id: string): void {
		this.candidateSearchService.submitTags(id, tags).subscribe(() => {
			this.toastService.show('candidate_search.tags_success', {
				classname: 'bg-success text-light',
				delay: TOAST_DEFAULT_DELAY,
			});
			this.closeModal();
		});
	}

	closeModal(): void {
		this.modalService.dismissAll();
	}
}
