import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute, ParamMap } from '@angular/router';
import { TalentAcquisitionService } from '@modules/admin/talent-acquisition/services/talent-acquisition.service';
import { ReferredCandidate } from '@shared/models/job-post.model';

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

	loadReferredCandidates(): void {
		this.loading = true;
		this.talentAcquisitionService.getAllReferredCandidates(this.params).subscribe(
			({ candidates, total }) => {
				this.referredCandidates = candidates;
				this.totalDocs = total;
				this.loading = false;
			},
			() => {
				this.loading = false;
				this.referredCandidates = [];
				this.totalDocs = 0;
			},
		);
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
