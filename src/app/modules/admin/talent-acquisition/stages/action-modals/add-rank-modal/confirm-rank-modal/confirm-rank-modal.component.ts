import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { Pagination } from '@shared/models/pagination.model';
import { UsedRanks } from '@shared/models/used-rank.model';
import { TalentAcquisitionService } from '../../../../services/talent-acquisition.service';
import { getPaginationInitials } from '@shared/constants/general';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';

@Component({
	selector: 'hyr-confirm-rank-modal',
	templateUrl: './confirm-rank-modal.component.html',
	styleUrls: ['./confirm-rank-modal.component.scss'],
})
export class ConfirmRankModalComponent implements OnInit {
	@Input() jobseekersWithSameRank!: UsedRanks;
	@Input() rankValue = 0;
	@Input() applicationId = '';
	pagination: Pagination = getPaginationInitials();
	modalSchema: ModalWrapper = {
		title: 'talent_acquisition.rank_application',
		submitLabel: 'others.ok',
		type: 'submit',
		submitDisabled: false,
	};

	constructor(private talentAcquisitionService: TalentAcquisitionService, public modal: NgbActiveModal) {}

	ngOnInit(): void {
		this.setPagination(
			this.jobseekersWithSameRank.page || 1,
			this.jobseekersWithSameRank.totalDocs,
			this.jobseekersWithSameRank.limit,
		);
	}

	getJobseekersWithSameRank(id: string, rank: number, page: number): void {
		this.talentAcquisitionService.getJobseekersWithSameRank(id, rank, page).subscribe(data => {
			this.jobseekersWithSameRank = data;
			this.setPagination(
				this.jobseekersWithSameRank.page || 1,
				this.jobseekersWithSameRank.totalDocs,
				this.jobseekersWithSameRank.limit,
			);
		});
	}

	setPagination(page: number, collectionSize: number, pageSize: number): void {
		this.pagination.page = page;
		this.pagination.collectionSize = collectionSize;
		this.pagination.pageSize = pageSize;
	}

	changePage(event: any): void {
		this.setPagination(event, this.pagination.collectionSize, this.pagination.pageSize);
		this.getJobseekersWithSameRank(this.applicationId, this.rankValue, this.pagination.page);
	}
}
