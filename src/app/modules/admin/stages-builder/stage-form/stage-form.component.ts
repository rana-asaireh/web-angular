import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { ACTIONS, TOAST_DEFAULT_DELAY } from '@shared/constants';
import { Action } from '@shared/models/stage';
import { Stage } from '@shared/models/stage.model';
import { StageAction } from '@shared/models/stages.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { combineLatest, Observable } from 'rxjs';
import { StagesBuilderService } from '../stages-builder.service';
import { StageActionCategoryFormComponent } from './stage-action-category-form/stage-action-category-form.component';
import { StageChecklistItemFormComponent } from './stage-checklist-item-form/stage-checklist-item-form.component';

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
		key: 'skippable',
		label: 'settings.stages_builder.can_be_skipped',
		placeholder: '',
		config: {
			hideTopLabel: true,
		},
	});
	associatedAction: InputBase<string> = new Dropdown({
		key: 'action',
		label: 'settings.stages_builder.associated_access',
		options: [],
		validation: { required: true },
	});
	finalStage: InputBase<boolean> = new Checkbox({
		key: 'final_stage',
		label: 'settings.stages_builder.final_stage',
		placeholder: '',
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
	creatingNewStage = false;
	canEditCheckListItem = true;
	canDeleteCheckListItem = true;
	canAddNewItemList = true;

	constructor(
		private route: ActivatedRoute,
		private router: Router,
		private inputsGeneratorService: InputsGeneratorService,
		private stagesBuilderService: StagesBuilderService,
		private modalService: NgbModal,
		private toastService: ToastService,
		private translate: TranslateService,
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
					...actions.map((item: StageAction, index: number) => {
						return {
							id: index + 1,
							value: item.name,
							key: item._id,
						};
					}),
				);
				this.form?.patchValue({
					name: stageDetails.name,
					action: stageDetails.actions ? stageDetails.actions[0] : '',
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

	createStage(): void {
		this.form?.markAllAsTouched();
		if (this.form?.valid) {
			const payload = {
				stage: {
					name: this.form.value.name,
					skippable: !!this.form.value.skippable,
					final_stage: !!this.form.value.final_stage,
					action: this.form.value.action,
					order: 3,
				},
				categories: this.categories.map(category => {
					return {
						name: category.name,
						project_location: category.selectedProjectLocation?.key,
						candidate_nationality: category.selectedCandidateNationality?.key,
						check_list: category.check_list,
					};
				}),
			};
			this.creatingNewStage = true;
			this.stagesBuilderService.createStage(payload).subscribe(
				_ => {
					this.toastService.show(this.translate.instant('settings.stages_builder.created_successfully'), {
						classname: 'bg-success text-light',
						delay: TOAST_DEFAULT_DELAY,
					});
					this.creatingNewStage = false;
				},
				() => {
					this.creatingNewStage = false;
				},
			);
		}
	}

	updateStage(): void {
		this.form?.markAllAsTouched();
		if (this.form?.valid) {
			const payload = {
				stage: {
					name: this.form.value.name,
					skippable: !!this.form.value.skippable,
					final_stage: !!this.form.value.final_stage,
					action: this.form.value.action,
					order: 3,
				},
			};
			this.stagesBuilderService.updateStage(this.id, payload).subscribe(
				_ => {
					this.toastService.show(this.translate.instant('settings.stages_builder.created_successfully'), {
						classname: 'bg-success text-light',
						delay: TOAST_DEFAULT_DELAY,
					});
				},
				() => {},
			);
		}
	}

	updateNameIfNeeded(): void {
		const nameFormControl = this.form?.get('name');
		if (nameFormControl?.dirty) {
			nameFormControl?.markAsPristine();
			this.updateStage();
		}
	}

	associatedActionDropdownChanged(event: any): void {
		this.selectedAction = this.associatedActionsList.find(action => action._id === event.id) || null;
		if (this.id) {
			this.updateStage();
		}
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

	editCategory(categoryToEdit: any): void {
		const modalReference = this.modalService.open(StageActionCategoryFormComponent, {
			size: 'lg',
		});
		modalReference.componentInstance.categoryObject = categoryToEdit;
		modalReference.result.then(
			category => {
				this.categories.push(category);
			},
			() => {},
		);
	}
	deleteCategory(index: number): void {
		this.categories.splice(index, 1);
	}

	openAddNewCheckListItem(category: any): void {
		const modalReference = this.modalService.open(StageChecklistItemFormComponent, {
			size: 'w-full',
		});
		modalReference.componentInstance.category = category;
		modalReference.result.then(
			cheListItem => {
				category.check_list ? category.check_list.push(cheListItem) : (category.check_list = [cheListItem]);
			},
			() => {},
		);
	}

	editCheckListItem(checkListToEdit: any): void {
		const modalReference = this.modalService.open(StageChecklistItemFormComponent, {
			size: 'w-full',
		});
		modalReference.componentInstance.checkListItemObject = checkListToEdit;
		modalReference.result.then(
			category => {
				this.categories.push(category);
			},
			() => {},
		);
	}
	deleteCheckListItem(category: any, index: number): void {
		category.check_list.splice(index, 1);
	}
}
