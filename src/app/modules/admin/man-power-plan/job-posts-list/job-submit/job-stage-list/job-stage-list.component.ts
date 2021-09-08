import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { Stage } from '@shared/models/stages.model';

@Component({
	selector: 'hyr-job-stage-list',
	templateUrl: './job-stage-list.component.html',
	styleUrls: ['./job-stage-list.component.scss'],
})
export class JobStageListComponent implements OnInit, OnChanges {
	@Input() stageClone!: Stage[];
	@Input() stageList!: Stage[];
	@Input() numberOfApplications!: number;
	@Input() form: FormGroup = new FormGroup({});
	stagesDropdown = new Dropdown({
		key: 'stages',
		value: '',
		label: 'man_power_plan.select_the_stages_you_want_to_use',
		options: [],
		config: {
			isSearchable: true,
			multiple: true,
			closeOnSelect: false,
			withCheckboxes: true,
		},
	});

	constructor(private inputGeneratorService: InputsGeneratorService, private translateService: TranslateService) {}

	ngOnInit(): void {}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes.stageClone?.currentValue) {
			this.initializeStageListAndStagesDropdown();
		}
		if (changes.numberOfApplications && this.numberOfApplications) {
			this.form.get(this.stagesDropdown.key)?.disable();
		}
	}

	initializeForm(stagesValue: any): void {
		this.stagesDropdown.value = stagesValue;
		this.form.addControl(
			this.stagesDropdown.key,
			this.inputGeneratorService.generateFormControl(this.stagesDropdown),
		);
	}

	initializeStageListAndStagesDropdown(): void {
		const newStageList: Stage[] = [];
		// add all the stages in stageClone
		this.stageClone.forEach(stage => {
			newStageList.push(stage);
		});
		// add the stages that are not already in stageClone
		this.stageList.forEach(stage => {
			if (!this.stageClone.find(stageCloneItem => stageCloneItem._id === stage._id)) {
				newStageList.push(stage);
			}
		});
		// sort newStageList based on stage order
		newStageList.sort((stage1, stage2) => {
			if (stage1.order < stage2.order) {
				return -1;
			}
			if (stage1.order > stage2.order) {
				return 1;
			}
			return 0;
		});
		this.stageList = newStageList;
		this.stagesDropdown.options = this.stageList.map((stage, index) => {
			let name = stage.name;
			if (stage.translations && this.translateService.currentLang !== 'en') {
				name = stage.translations[this.translateService.currentLang.toUpperCase()].name;
			}
			return {
				id: index,
				key: stage._id,
				value: name,
				disabled: stage.fixed,
			};
		});
		let selectedStages: Stage[] = [];
		let selectedStagesIds: string[] = [];
		if (this.stageClone.length) {
			selectedStages = this.stageClone;
		} else {
			selectedStages = this.stageList.filter(stage => stage.fixed);
		}
		selectedStagesIds = selectedStages.map(stage => stage._id);
		this.initializeForm(selectedStagesIds);
	}

	stagesChanged(event: any): void {
		const selectedStages = event.id as any[];
		// keep the stages in the right order and keep the fixed stages
		const orderedSelectedStages = this.stageList.filter(
			stage => selectedStages.find(selectedStage => selectedStage.key === stage._id) || stage.fixed,
		);
		const orderedSelectedIds = orderedSelectedStages.map(stage => stage._id);
		this.form.get(this.stagesDropdown.key)?.patchValue(orderedSelectedIds);
	}
}
