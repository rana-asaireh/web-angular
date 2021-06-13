import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { TalentAcquisitionService } from '../../services/talent-acquisition.service';
import { APPLICATION_STAGES } from '@shared/constants';
import { Stage } from '@shared/models/stages.model';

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
	@Input() activeStage: Stage = {
		_id: '',
		name: '',
		order: 0,
		total_job_applications: 0,
		actions: [],
		fixed_name: '',
		fixed: false,
		skippable: false,
		deletable: false,
		applications_count: 0,
		deleted: false,
		final_stage: false,
		count: 0,
	};
	@Input() formGroup: FormGroup = new FormGroup({});
	@Output() formSubmitted = new EventEmitter<any>();
	@Output() closeModal = new EventEmitter<any>();
	sliderRange = { from: 0, to: 100 };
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
		this.getDestinationStages();
	}

	// get destination stages wants to move into
	getDestinationStages(): void {
		// if in applied stage the destination stage will be reviewed, shortlisted, unsuccessful
		if (this.activeStage.name === APPLICATION_STAGES.APPLIED) {
			const stagesDestinationList = [
				APPLICATION_STAGES.REVIEWED,
				APPLICATION_STAGES.SHORTLISTED,
				APPLICATION_STAGES.UNSUCCESSFUL,
			];

			this.stagesList = this.stagesList.filter((item: Stage) => {
				return stagesDestinationList.includes(item.name);
			});
		}
		// if in shortlist stage or later the destination stage will be unsuccessful
		else if (this.activeStage.order && this.activeStage.order >= 3) {
			this.stagesList = this.stagesList.filter((item: Stage) => {
				return item.name === APPLICATION_STAGES.UNSUCCESSFUL;
			});
		}

		this.talentAcquisitionService.fillDropDownOption(this.stagesList).then((arrayList: any) => {
			this.stage.options = arrayList;
		});
	}

	sliderRangeChanged($event: any): void {
		this.sliderRange = $event;
	}
}
