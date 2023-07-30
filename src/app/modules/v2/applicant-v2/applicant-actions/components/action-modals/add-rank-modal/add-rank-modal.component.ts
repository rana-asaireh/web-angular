import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { Pagination } from '@shared/models/pagination.model';
import { UsedRanks } from '@shared/models/used-rank.model';
import { TalentAcquisitionService } from 'src/app/modules/admin/talent-acquisition/services/talent-acquisition.service';
import { ConfirmRankModalComponent } from './confirm-rank-modal/confirm-rank-modal.component';
import { getPaginationInitials } from '@shared/constants/general';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';

@Component({
	selector: 'hyr-add-rank-modal',
	templateUrl: './add-rank-modal.component.html',
	styleUrls: ['./add-rank-modal.component.scss'],
})
export class AddRankModalComponent implements OnInit {
	@Input() applicationId = '';
	@Input() applicationRank: number | undefined = undefined;
	@Output() rankSubmitted = new EventEmitter<any>();
	@Output() closeModal = new EventEmitter<any>();
	modalSchema: ModalWrapper = {
		title: 'talent_acquisition.rank_application',
		isCloseButtonShown: false,
		submitLabel: 'others.update',
	};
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
	) {}

	ngOnInit(): void {
		if (this.applicationRank) {
			this.rank.value = this.applicationRank.toString();
		}
		this.formGroup.addControl(this.rank.key, this.inputGeneratorService.generateFormControl(this.rank));
	}

	submitRank(): void {
		this.formGroup.markAllAsTouched();
		if (this.formGroup.valid) {
			this.rankValue = this.formGroup.value.rank;
			this.getJobseekersWithSameRank(this.applicationId, this.rankValue, 1);
		}
	}

	getJobseekersWithSameRank(id: string, rank: number, page: number): void {
		this.talentAcquisitionService.getJobseekersWithSameRank(id, rank, page).subscribe(data => {
			if (data.docs.length) {
				this.jobseekersWithSameRank = data;
				const modalReference = this.modalService.open(ConfirmRankModalComponent, { centered: true });
				modalReference.componentInstance.jobseekersWithSameRank = this.jobseekersWithSameRank;
				modalReference.componentInstance.rankValue = this.rankValue;
				modalReference.componentInstance.applicationId = this.applicationId;
				modalReference.result.then(
					() => {
						this.rankSubmitted.emit({ rank });
					},
					() => {},
				);
			} else {
				this.rankSubmitted.emit({ rank });
			}
		});
	}
}
