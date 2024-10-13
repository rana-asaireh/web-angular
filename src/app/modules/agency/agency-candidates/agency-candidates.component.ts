import { Component, Input, OnInit } from '@angular/core';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { USER_TYPES } from '@shared/constants/users';
import { AgencyCandidates } from '@shared/models/applicant';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { yearMonthDay } from '@shared/utilities/dates';
import { AgencyService } from '../services/agency.service';

@Component({
	selector: 'hyr-agency-candidates',
	templateUrl: './agency-candidates.component.html',
	styleUrls: ['./agency-candidates.component.scss'],
})
export class AgencyCandidatesComponent implements OnInit {
	@Input() jobInfo: { jobId: string; jobTitle?: string } | undefined;
	isAgencyUser = false;
	params = { page: 1, sort: 'created_at:-1' };
	agencyCandidates!: AgencyCandidates;

	constructor(
		private agencyService: AgencyService,
		public activatedRoute: ActivatedRoute,
		public paginationService: PaginationService,
		private currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {
		this.isAgencyUser = this.currentUserService.getUserType() === USER_TYPES.AGENCY;
		if (!this.jobInfo) {
			this.jobInfo = this.agencyService.getParams(this.activatedRoute?.snapshot?.params);
		}
		if (this.isAgencyUser) {
			this.activatedRoute.queryParamMap.subscribe((params: ParamMap) => {
				this.paginationService.pagination.page = +(params.get('page') || '1');
				this.params.page = this.paginationService.pagination.page;
				this.loadCandidates();
			});
		} else {
			this.loadCandidates();
		}
	}

	loadCandidates(): void {
		this.agencyService.getAgencyCandidates(this.jobInfo?.jobId || '', this.params).subscribe(data => {
			this.agencyCandidates = data;
			//this.application_reference_id:this.applicant.application_reference_id
			this.paginationService.setPagination(this.paginationService.pagination?.page, data.totalDocs, data.limit);
			console.log(data);
		});
	}

	changePage(event: number): void {
		this.paginationService.changePage(event);
		this.params.page = event;
		if (this.isAgencyUser) {
			scrollTo();
		} else {
			this.loadCandidates();
		}
	}

	reset(): void {
		this.params = { page: 1, sort: 'created_at:-1' };
		this.loadCandidates();
	}

	changeQuery(event: any): void {
		if (!event?.event?.id && !event.event.date) {
			delete this.params[event.input.key];
		} else {
			this.params = { ...this.params, [event.input.key]: event?.event?.id || yearMonthDay(event?.event?.date) };
		}
		this.params.page = 1;
		this.paginationService.pagination.page = 1;
		this.loadCandidates();
	}
}
