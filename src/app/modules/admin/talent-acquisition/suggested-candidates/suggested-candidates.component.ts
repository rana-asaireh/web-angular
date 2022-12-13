import { Component, OnInit } from '@angular/core';
import { Location } from '@angular/common';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { JobPostSubmitService } from '../../man-power-plan/job-posts-list/job-submit/job-post-submit.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { TalentAcquisitionService } from '../services/talent-acquisition.service';
import { SuggestedCandidates } from '@shared/models/suggested-candidates.model';
import { JobSeeker } from '@shared/models/applicant';
import { CandidateSearchService } from '../candidate-search/services/candidate-search.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TagsService } from 'src/app/modules/job-seeker/profile/profile-components/tags/services/tags.service';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { PaginateService } from '@shared/components/pagination/paginate.service';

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
		public paginateService: PaginateService,
	) {}

	ngOnInit(): void {
		this.route.queryParamMap.subscribe((params: ParamMap) => {
			const newSelectedPageInUrl = +(params.get('page') || '1');
			this.paginateService.pagination.page = newSelectedPageInUrl;
			this.route.paramMap.subscribe((param: ParamMap) => {
				this.jobId = param.get('jobId') as string;
				this.jobPostSubmitService.getJobPost(this.jobId).subscribe(response => {
					this.jobTitle = response.basic_details.title;
				});
				this.getSuggestedCandidates(this.jobId, this.paginateService.pagination.page);
			});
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
			this.paginateService.setPagination(response.page || 1, response.totalDocs || 0, response.limit || 10);
		});
	}

	changePage(event: any): void {
		this.paginateService.changePage(event);
		this.paginateService.updateURL();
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
