import { Component, Input, OnInit } from '@angular/core';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { PaginationService } from '@shared/components/pagination/pagination.service';
import { AgencyCandidates } from '@shared/models/applicant';
import { AgencyService } from '../services/agency.service';

@Component({
	selector: 'hyr-agency-candidates',
	templateUrl: './agency-candidates.component.html',
	styleUrls: ['./agency-candidates.component.scss'],
})
export class AgencyCandidatesComponent implements OnInit {
	@Input() jobInfo: { jobId: string; jobTitle: string } | undefined;
	params = { page: 1 };
	agencyCandidates!: AgencyCandidates;

	constructor(
		private agencyService: AgencyService,
		public activatedRoute: ActivatedRoute,
		public paginationService: PaginationService,
	) {}

	ngOnInit(): void {
		if (!this.jobInfo) {
			this.jobInfo = this.agencyService.getParams(this.activatedRoute?.snapshot?.params);
		}
		this.loadCandidates();

		this.activatedRoute.queryParamMap.subscribe((params: ParamMap) => {
			this.paginationService.pagination.page = +(params.get('page') || '1');
			this.loadCandidates();
		});
	}

	loadCandidates(): void {
		this.agencyService.getAgencyCandidates(this.jobInfo?.jobId || '', this.params).subscribe(data => {
			this.agencyCandidates = data;
		});
	}

	changePage(event: number): void {
		this.paginationService.changePage(event);
		this.params.page = event;
		scrollTo();
		this.paginationService.updateURL();
	}
}
