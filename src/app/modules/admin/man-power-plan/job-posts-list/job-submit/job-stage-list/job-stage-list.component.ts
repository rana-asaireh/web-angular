import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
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
		validation: { required: true },
	});

	constructor(
		private inputGeneratorService: InputsGeneratorService,
		private translateService: TranslateService,
		private router: Router,
	) {}

	ngOnInit(): void {}

	ngOnChanges(changes: SimpleChanges): void {
		const isCopy = this.router.url.includes('copy_type');
		if (changes.stageClone?.currentValue) {
			this.initializeStageListAndStagesDropdown(isCopy);
		}
		if (changes.numberOfApplications && this.numberOfApplications && !isCopy) {
			this.form.get(this.stagesDropdown.key)?.disable();
		}
	}

	initializeForm(stagesValue: any): void {
		this.stagesDropdown.value = stagesValue;
		if (this.form.get(this.stagesDropdown.key)) {
			this.form.removeControl(this.stagesDropdown.key);
		}
		this.form.addControl(
			this.stagesDropdown.key,
			this.inputGeneratorService.generateFormControl(this.stagesDropdown),
		);
	}

	initializeStageListAndStagesDropdown(isCopy: boolean): void {
		if (!isCopy) {
			const newStagesList: Stage[] = [];
			// add all the stages in stageClone
			this.stageClone.forEach(stage => {
				newStagesList.push(stage);
			});
			// add the stages that are not already in stageClone
			this.stageList.forEach(stage => {
				if (!this.stageClone.find(stageCloneItem => stageCloneItem._id === stage._id)) {
					newStagesList.push(stage);
				}
			});
			// sort newStageList based on stage order
			newStagesList.sort((stage1, stage2) => {
				return stage1.order - stage2.order;
			});
			this.stageList = newStagesList;
		}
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
		let selectedStagesIds: string[] = [];
		if (this.stageClone.length && !isCopy) {
			selectedStagesIds = this.stageClone.map(stage => stage._id);
		} else {
			selectedStagesIds = this.stageList.filter(stage => stage.fixed).map(stage => stage._id);
		}
		this.initializeForm(selectedStagesIds);
	}

	stagesChanged(event: any): void {
		const selectedStages = event.id as any[];
		// keep the stages in the right order and keep the fixed stages
		const orderedSelectedIds = this.stageList
			.filter(stage => selectedStages.find(selectedStage => selectedStage.key === stage._id) || stage.fixed)
			.map(stage => stage._id);
		this.form.get(this.stagesDropdown.key)?.patchValue(orderedSelectedIds);
	}
}
