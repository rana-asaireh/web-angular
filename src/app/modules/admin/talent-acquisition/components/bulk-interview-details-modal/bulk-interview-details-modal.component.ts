import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { InterviewSlots } from '@shared/models/applicant';
import { Pagination } from '@shared/models/pagination.model';
import { TalentAcquisitionService } from '../../services/talent-acquisition.service';
import { getPaginationInitials } from '@shared/constants/general';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { InterviewGETModel } from '@shared/models/interview.model';

@Component({
	selector: 'hyr-bulk-interview-details-modal',
	templateUrl: './bulk-interview-details-modal.component.html',
	styleUrls: ['./bulk-interview-details-modal.component.scss'],
})
export class BulkInterviewDetailsModalComponent implements OnInit {
	@Input() jobId = '';
	@Input() activeStage = '';
	@Output() closeModal = new EventEmitter<any>();
	pagination: Pagination = getPaginationInitials();
	interviewForm: FormGroup = new FormGroup({});
	interviewSlots: InterviewSlots | undefined;
	interviewSlotList: InterviewGETModel[] = [];
	constructor(private talentAcquisitionService: TalentAcquisitionService) {}
	modalSchema: ModalWrapper = {
		title: 'talent_acquisition.Invitations_details',
		closeLabel: 'talent_acquisition.cancel',
		withPadding: false,
		isHeaderWithBorder: true,
		isSubmitButtonShown: false,
		isCloseButtonShown: true,
	};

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
			this.interviewSlots = res;
			this.interviewSlotList = res.docs as InterviewGETModel[];
			this.setPagination(res?.page || 1, res.totalDocs, res.limit);
		});
	}
}
