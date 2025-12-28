import { Component, Input, OnInit } from '@angular/core';
import { TalentAcquisitionService } from '@modules/admin/talent-acquisition/services/talent-acquisition.service';
import { Applicant } from '@shared/models/applicant';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { WeightedFormField } from '@shared/models/stages.model';

@Component({
	selector: 'hyr-weighted-action-form-modal',
	templateUrl: './weighted-action-form-modal.component.html',
	styleUrls: ['./weighted-action-form-modal.component.scss'],
})
export class WeightedActionFormModalComponent implements OnInit {
	@Input() application!: Applicant;
	modalSchema: ModalWrapper = {
		title: 'settings.stages_builder.calculations',
		withPadding: false,
		isSubmitButtonShown: false,
	};
	weightedActionFormData: WeightedFormField[] = [];

	constructor(private talentAcquisitionService: TalentAcquisitionService) {}

	ngOnInit(): void {
		this.loadWeightedActionForm();
	}

	loadWeightedActionForm(): void {
		this.talentAcquisitionService
			.getWeightedActionFormItems({
				applicationId: this.application._id,
				stageId: '',
			})
			.subscribe((data: WeightedFormField[]) => {
				this.weightedActionFormData = data;
			});
	}
}
