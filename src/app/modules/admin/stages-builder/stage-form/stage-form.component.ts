import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { Radio } from '@shared/components/form-inputs/components/radio/radio';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { StageAction } from '@shared/models/stages.model';
import { StagesBuilderService } from '../stages-builder.service';

@Component({
	selector: 'hyr-stage-form',
	templateUrl: './stage-form.component.html',
	styleUrls: ['./stage-form.component.scss'],
})
export class StageFormComponent implements OnInit {
	id = '';
	form: FormGroup | null = null;
	stageName: InputBase<string> = new TextBox({
		key: 'stageName',
		label: 'settings.stages_builder.stage_name',
		placeholder: 'settings.stages_builder.enter_stage_name',
		validation: {
			required: true,
		},
	});
	canBeSkipped: InputBase<boolean> = new Checkbox({
		key: 'canBeSkipped',
		label: 'settings.stages_builder.can_be_skipped',
		placeholder: '',
		validation: {
			required: true,
		},
		config: {
			hideTopLabel: true,
		},
	});
	associatedAccess: InputBase<string> = new Dropdown({
		key: 'associatedAccess',
		label: 'settings.stages_builder.associated_access',
		options: [],
		validation: { required: true },
	});
	stageType: InputBase<string | boolean> = new Radio({
		key: 'stageType',
		value: false,
		label: 'settings.stages_builder.',
		config: {
			hideTopLabel: true,
			values: [
				{ value: true, label: 'normal_stage' },
				{ value: false, label: 'final_stage' },
			],
		},
		validation: { required: true },
	});

	constructor(
		private route: ActivatedRoute,
		private router: Router,
		private inputsGeneratorService: InputsGeneratorService,
		private stagesBuilderService: StagesBuilderService,
	) {}

	ngOnInit(): void {
		this.route.queryParams.subscribe(params => {
			this.id = params.id;
		});
		this.buildForm();
		this.loadActions();
	}

	buildForm(): void {
		this.form = this.inputsGeneratorService.generateFormGroup([
			this.stageName,
			this.canBeSkipped,
			this.associatedAccess,
			this.stageType,
		]);
	}

	loadActions(): void {
		this.stagesBuilderService.loadActions().subscribe((actions: { docs: StageAction[] }) => {
			this.associatedAccess.options?.splice(
				0,
				this.associatedAccess.options.length,
				...actions.docs.map((action, index) => {
					return {
						id: index,
						value: action.name,
						key: action._id,
					};
				}),
			);
		});
	}

	back(): void {
		this.router.navigate(['admin/stages-builder']);
	}
}
