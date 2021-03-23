import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { Stage } from '@shared/models/stage';
import { TalentAcquisitionService } from '../../services/talent-acquisition.service';

@Component({
	selector: 'hyr-bulk-feedback-modal',
	templateUrl: './bulk-feedback-modal.component.html',
	styleUrls: ['./bulk-feedback-modal.component.scss'],
})
export class BulkFeedbackModalComponent implements OnInit {
	constructor(
		private inputsGenerator: InputsGeneratorService,
		private talentAcquisitionService: TalentAcquisitionService,
	) {}

	@Input() stagesList: Stage[] = [];
	@Input() formGroup: FormGroup = new FormGroup({});
	@Output() formSubmitted = new EventEmitter<any>();
	@Output() closeModal = new EventEmitter<any>();
	stage: InputBase<string> = new Dropdown({
		key: 'stage',
		label: 'talent_acquisition.move_to',
		config: {
			hideTopLabel: false,
			isSearchable: true,
		},
		validation: { required: true },
	});

	ngOnInit(): void {
		this.formGroup.addControl('stage', this.inputsGenerator.generateFormControl(this.stage));
		this.talentAcquisitionService.fillDropDownOption(this.stagesList).then((arrayList: any) => {
			this.stage.options = arrayList;
		});
	}
}
