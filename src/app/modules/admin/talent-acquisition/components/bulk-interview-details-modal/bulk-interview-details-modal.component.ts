import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { getPaginationInitials } from '@shared/constants';
import { Pagination } from '@shared/models/pagination.model';
import { TalentAcquisitionService } from '../../services/talent-acquisition.service';

@Component({
	selector: 'hyr-bulk-interview-details-modal',
	templateUrl: './bulk-interview-details-modal.component.html',
	styleUrls: ['./bulk-interview-details-modal.component.scss'],
})
export class BulkInterviewDetailsModalComponent implements OnInit {
	constructor(private talentAcquisitionService: TalentAcquisitionService) {}

	@Input() jobId = '';
	@Input() activeStage = '';
	@Output() closeModal = new EventEmitter<any>();
	pagination: Pagination = getPaginationInitials();
	interviewForm: FormGroup = new FormGroup({});
	list: any = [];

	ngOnInit(): void {
		this.loadItems();
	}

	setPagination(page: number, collectionSize: number, pageSize: number): void {
		if (this.pagination) {
			this.pagination.page = page;
			this.pagination.collectionSize = collectionSize;
			this.pagination.pageSize = pageSize;
		}
	}

	changePage(event: any): void {
		this.setPagination(event, this.pagination.collectionSize, this.pagination.pageSize);
		this.loadItems();
	}

	loadItems(): void {
		const params = {
			job_post: this.jobId,
			stage: this.activeStage,
			page: this.pagination.page,
			limit: 50,
		};
		this.talentAcquisitionService.listInterviewSlotsDetails(params).subscribe(res => {
			this.list = res;
			this.setPagination(res.page, res.totalDocs, res.limit);
		});
	}
}
