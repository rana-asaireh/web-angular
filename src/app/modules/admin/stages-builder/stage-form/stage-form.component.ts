import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { ACTIONS } from '@shared/constants';
import { Action } from '@shared/models/stage';
import { Stage } from '@shared/models/stage.model';
import { StageAction } from '@shared/models/stages.model';
import { combineLatest, Observable } from 'rxjs';
import { StagesBuilderService } from '../stages-builder.service';
import { StageActionCategoryFormComponent } from './stage-action-category-form/stage-action-category-form.component';

@Component({
	selector: 'hyr-stage-form',
	templateUrl: './stage-form.component.html',
	styleUrls: ['./stage-form.component.scss'],
})
export class StageFormComponent implements OnInit {
	id = '';
	form: FormGroup | null = null;
	name: InputBase<string> = new TextBox({
		key: 'name',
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
	associatedAction: InputBase<string> = new Dropdown({
		key: 'associatedAccess',
		label: 'settings.stages_builder.associated_access',
		options: [],
		validation: { required: true },
	});
	finalStage: InputBase<boolean> = new Checkbox({
		key: 'stageType',
		label: 'settings.stages_builder.final_stage',
		placeholder: '',
		validation: {
			required: true,
		},
		config: {
			hideTopLabel: true,
		},
	});
	selectedAction: Action | null = null;
	ACTIONS = ACTIONS;
	categories: any[] = [];
	associatedActionsList: Action[] = [];
	// TODO: remove test code
	canEditCategory = true;
	canDeleteCategory = true;

	constructor(
		private route: ActivatedRoute,
		private router: Router,
		private inputsGeneratorService: InputsGeneratorService,
		private stagesBuilderService: StagesBuilderService,
		private modalService: NgbModal,
	) {}

	ngOnInit(): void {
		this.route.paramMap.subscribe(params => {
			this.id = params.get('id') || '';
			// load stage data
			combineLatest([this.loadStageInfo(this.id), this.loadActions()]).subscribe(([stageDetails, actions]) => {
				this.associatedActionsList = actions;
				this.associatedAction.options?.splice(
					0,
					this.associatedAction.options.length,
					...actions.map((action: StageAction, index: number) => {
						return {
							id: index,
							value: action.name,
							key: action._id,
						};
					}),
				);
				this.form?.patchValue({
					name: stageDetails.name,
				});
			});
		});
		this.buildForm();
	}

	loadStageInfo(id: string): Observable<Stage> {
		return this.stagesBuilderService.getStageDetails(id);
	}

	buildForm(): void {
		this.form = this.inputsGeneratorService.generateFormGroup([
			this.name,
			this.canBeSkipped,
			this.associatedAction,
			this.finalStage,
		]);
	}

	loadActions(): Observable<StageAction[]> {
		return this.stagesBuilderService.loadActions();
	}

	back(): void {
		this.router.navigate(['admin/stages-builder']);
	}

	associatedActionDropdownChanged(event: any): void {
		this.selectedAction = this.associatedActionsList.find(action => action._id === event.id) || null;
	}

	openAddNewCategoryPopup(): void {
		const modalReference = this.modalService.open(StageActionCategoryFormComponent, {
			size: 'lg',
		});
		modalReference.result.then(
			category => {
				this.categories.push(category);
			},
			() => {},
		);
	}

	editCategory(): void {}
	deleteCategory(): void {}
}
