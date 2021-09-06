import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { Stage } from '@shared/models/stages.model';
import { JobPostSubmitService } from '../job-post-submit.service';

@Component({
	selector: 'hyr-job-stage-list',
	templateUrl: './job-stage-list.component.html',
	styleUrls: ['./job-stage-list.component.scss'],
})
export class JobStageListComponent implements OnInit, OnChanges {
	@Input() form: FormGroup = new FormGroup({});
	@Input() stageClone!: Stage[];
	stageList!: Stage[];
	stagesDropdown = new Dropdown({
		key: 'stages',
		value: '',
		label: 'man_power_plan.select_the_stages_you_want_to_use',
		options: [],
		config: {
			isSearchable: true,
			multiple: true,
			closeOnSelect: false,
		},
	});

	constructor(
		private jobPostSubmitService: JobPostSubmitService,
		private inputGeneratorService: InputsGeneratorService,
	) {}

	ngOnInit(): void {
		this.form.addControl(
			this.stagesDropdown.key,
			this.inputGeneratorService.generateFormControl(this.stagesDropdown),
		);
		this.getStages();
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes.stageClone?.currentValue) {
			console.log(this.stageClone);
		}
	}

	getStages(): void {
		this.jobPostSubmitService.getStages().subscribe(data => {
			this.stageList = data;
			console.log('stages ready');
			this.stagesDropdown.options = this.stageList.map((stage, index) => {
				return {
					id: index,
					key: stage._id,
					value: stage.name,
				};
			});
			const fixedStages = this.stageList
				.filter(stage => stage.fixed)
				.map(stage => {
					return stage._id;
				});
			this.form.patchValue({ stages: fixedStages });
		});
	}

	stagesChanged(event: any): void {
		const selectedIds = event.id as string[];
		// keep the stages in the right order and keep the fixed stages
		const orderedSelectedIds = this.stageList
			.filter(stage => selectedIds.indexOf(stage._id) > -1 || stage.fixed)
			.map(stage => stage._id);
		this.form.get(this.stagesDropdown.key)?.patchValue(orderedSelectedIds);
	}
}
