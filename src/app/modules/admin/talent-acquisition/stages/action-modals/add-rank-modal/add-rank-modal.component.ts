import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { getPaginationInitials } from '@shared/constants';
import { Pagination } from '@shared/models/pagination.model';
import { UsedRanks } from '@shared/models/used-rank.model';
import { TalentAcquisitionService } from '../../../services/talent-acquisition.service';

@Component({
	selector: 'hyr-add-rank-modal',
	templateUrl: './add-rank-modal.component.html',
	styleUrls: ['./add-rank-modal.component.scss'],
})
export class AddRankModalComponent implements OnInit {
	@Input() applicationId = '';
	@Output() rankSubmitted = new EventEmitter<any>();
	@Output() closeModal = new EventEmitter<any>();
	@ViewChild('rankConfirm') rankConfirm: any;

	formGroup: FormGroup = new FormGroup({});
	rank = new TextBox({
		key: 'rank',
		type: 'number',
		label: 'talent_acquisition.rank',
		validation: { required: true, min: 1 },
	});
	jobseekersWithSameRank!: UsedRanks;
	pagination: Pagination = getPaginationInitials();
	rankValue = 0;

	constructor(
		private inputGeneratorService: InputsGeneratorService,
		private talentAcquisitionService: TalentAcquisitionService,
		private modalService: NgbModal,
		public modal: NgbActiveModal,
	) {}

	ngOnInit(): void {
		this.formGroup.addControl(this.rank.key, this.inputGeneratorService.generateFormControl(this.rank));
	}

	submitRank(): void {
		this.formGroup.markAllAsTouched();
		if (this.formGroup.valid) {
			this.rankValue = this.formGroup.value.rank;
			this.getJobseekersWithSameRank(this.applicationId, this.rankValue, 1, true);
		}
	}

	getJobseekersWithSameRank(id: string, rank: number, page: number, openModal = false): void {
		this.talentAcquisitionService.getJobseekersWithSameRank(id, rank, page).subscribe(data => {
			if (data.docs.length) {
				this.jobseekersWithSameRank = data;
				this.setPagination(data.page, data.totalDocs, data.limit);
				if (openModal) {
					this.modalService.open(this.rankConfirm, { centered: true }).result.then(
						() => {
							this.rankSubmitted.emit({ rank });
						},
						() => {},
					);
				}
			} else {
				this.rankSubmitted.emit({ rank });
			}
		});
	}

	setPagination(page = 1, collectionSize: number, pageSize: number): void {
		this.pagination.page = page;
		this.pagination.collectionSize = collectionSize;
		this.pagination.pageSize = pageSize;
	}

	changePage(event: any): void {
		this.setPagination(event, this.pagination.collectionSize, this.pagination.pageSize);
		this.getJobseekersWithSameRank(this.applicationId, this.rankValue, this.pagination.page);
	}
}
