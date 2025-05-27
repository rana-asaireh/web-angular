import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute, ParamMap } from '@angular/router';
import { TalentAcquisitionService } from '@modules/admin/talent-acquisition/services/talent-acquisition.service';
import { ReferredCandidate, ReferredCandidateResponse } from '@shared/models/job-post.model';

@Component({
	selector: 'hyr-referred-candidates',
	templateUrl: './referred-candidates.component.html',
	styleUrls: ['./referred-candidates.component.scss'],
})
export class ReferredCandidatesComponent implements OnInit {
	referredCandidates: ReferredCandidate[] = [];
	totalDocs = 0;
	params: { [param: string]: string | number | boolean } = {};
	searchInputValue = '';
	page = 1;
	pageSize = 10;
	loading = true;

	constructor(
		private talentAcquisitionService: TalentAcquisitionService,
		private router: Router,
		private activatedRoute: ActivatedRoute,
	) {}

	ngOnInit(): void {
		this.activatedRoute.queryParamMap.subscribe((params: ParamMap) => {
			this.handleQueryParams({ params });
		});
	}

	handleQueryParams({ params }: { params: ParamMap }): void {
		this.page = +(params.get('page') || '1');
		this.searchInputValue = params.get('term') || '';
		this.params = { ...params.keys.reduce((acc, key) => ({ ...acc, [key]: params.get(key) }), {}) };
		this.loadReferredCandidates();
	}

	mapToReferredCandidate({ item }: { item: ReferredCandidateResponse }): ReferredCandidate {
		return {
			candidate_id: item.jobseeker?.id || item.jobseeker?._id || '',
			candidate_name: item.jobseeker?.full_name || '',
			profile_picture: item.jobseeker?.profile_picture || '',
			job_title: item.job_post?.basic_details?.title || '',
			application_status: item.current_stage?.stage?.name || '',
			referred_date: item.updated_at || '',
			current_status: item.current_status || '',
		};
	}

	loadReferredCandidates(): void {
		this.loading = true;
		this.talentAcquisitionService.getAllReferredCandidates(this.params).subscribe(
			data => {
				let rawArray: ReferredCandidateResponse[] = [];
				if (Array.isArray(data)) {
					rawArray = data;
					this.totalDocs = data.length;
				} else {
					rawArray = data.docs;
					this.totalDocs = data.totalDocs;
				}
				this.referredCandidates = rawArray.map(item => this.mapToReferredCandidate({ item }));
				this.addMockCandidate();
				this.loading = false;
			},
			() => {
				this.loading = false;
			},
		);
	}

	addMockCandidate(): void {
		this.referredCandidates.push({
			candidate_id: 'mock-id',
			candidate_name: 'Test User',
			profile_picture: '',
			job_title: 'Mock Job Title',
			application_status: 'Interviewing Phase',
			referred_date: new Date().toISOString(),
			current_status: 'Active',
		});
	}

	changePage(page: number): void {
		this.navigateWithQueryParams({ page });
	}

	navigateWithQueryParams({ page }: { page: number }): void {
		this.router.navigate([], { queryParams: { ...this.params, page } });
	}

	reset(): void {
		this.router.navigate([], { queryParams: {} });
	}
}
