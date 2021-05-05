import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { ACTIONS, TOAST_DEFAULT_DELAY } from '@shared/constants';
import { ActionCategory, Stage, StageAction } from '@shared/models/stages.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { properCase, removeNonWord } from '@shared/utilities/string';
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
		label: 'settings.stages_builder.associated_action',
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
	selectedAction: StageAction | null = null;
	ACTIONS = ACTIONS;
	categories: any[] = [];
	associatedActionsList: StageAction[] = [];
	// TODO: remove test code
	canEditCategory = true;
	canDeleteCategory = true;
	canEditCheckListItem = true;
	canDeleteCheckListItem = true;
	canAddNewCheckListItem = true;
	creatingNewStage = false;
	stageDetails: Stage | null = null;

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
		this.buildForm();
		this.route.paramMap.subscribe(params => {
			this.id = params.get('id') || '';
			// load stage data
			combineLatest([this.loadStageInfo(this.id), this.loadActions()]).subscribe(([stageDetails, actions]) => {
				this.stageDetails = stageDetails;
				this.associatedActionsList = actions;
				if (stageDetails.actions && stageDetails.actions[0]) {
					this.selectedAction = actions.find(action => action._id === stageDetails.actions[0]._id) || null;
				}
				this.setActionsDropdownOptions(actions);
				this.form?.patchValue({
					name: stageDetails.name,
					action: stageDetails.actions && stageDetails.actions[0] ? stageDetails.actions[0]._id : '',
					skippable: stageDetails.skippable,
					final_stage: stageDetails.final_stage,
				});
				// disable all inputs except name if fixed stage
				if (this.stageDetails?.fixed) {
					this.form?.get('action')?.disable();
					this.form?.get('skippable')?.disable();
					this.form?.get('final_stage')?.disable();
				}
				this.categories = this.stageDetails ? this.parseCategoriesFromAPIToFormModel(this.stageDetails) : [];
			});
		});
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

	setActionsDropdownOptions(actions: StageAction[]): void {
		this.associatedAction.options?.splice(
			0,
			this.associatedAction.options.length,
			...actions.map((item: StageAction, index: number) => {
				return {
					id: index + 1,
					value: removeNonWord(properCase(item.name), ' '),
					key: item._id,
				};
			}),
		);
	}

	parseCategoriesFromAPIToFormModel(stageDetails: Stage): any[] {
		return (
			stageDetails.categories?.map(category => {
				return {
					_id: category._id,
					name: category.name,
					selectedProjectLocations: category.project_locations?.map((projectLocation: any) => {
						return { key: projectLocation._id, value: projectLocation.job_seeker };
					}),
					selectedCandidateNationalities: category.candidate_nationalities?.map(
						(candidateNationality: any) => {
							return { key: candidateNationality._id, value: candidateNationality.job_seeker };
						},
					),
					check_list: category.check_list?.map(item => {
						return {
							_id: item._id,
							name: item.name,
							document: item.document,
							two_way_upload: item.two_way_upload,
							incharge: item.incharge,
						};
					}),
				};
			}) || []
		);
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
						project_locations: category.selectedProjectLocations?.map(
							(projectLocation: any) => projectLocation.key,
						),
						candidate_nationalities: category.selectedCandidateNationalities?.map(
							(nationality: any) => nationality.key,
						),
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
					this.router.navigate(['admin/stages-builder']);
				},
				() => {
					this.creatingNewStage = false;
				},
			);
		}
	}

	updateStage(options?: { withCategories: boolean }): void {
		this.form?.markAllAsTouched();
		if (this.form?.valid) {
			const payload = {
				stage: {
					name: this.form.value.name,
					skippable: !!this.form.value.skippable,
					final_stage: !!this.form.value.final_stage,
					action: this.form.value.action,
					order: this.stageDetails?.order || 3,
				},
			};
			if (options?.withCategories) {
				(payload as any).categories = this.categories.map(category => {
					return {
						name: category.name,
						project_locations: category.selectedProjectLocation?.key,
						candidate_nationalities: category.selectedCandidateNationality?.key,
						check_list: category.check_list?.length ? category.check_list : undefined,
					};
				});
			}
			this.stagesBuilderService.updateStage(this.id, payload as any).subscribe(
				_ => {
					this.toastService.show(this.translate.instant('settings.stages_builder.updated_successfully'), {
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
		if (nameFormControl?.dirty && this.stageDetails?._id) {
			nameFormControl?.markAsPristine();
			this.updateStage();
		}
	}

	associatedActionDropdownChanged(event: any): void {
		// const previousAction = { ...this.selectedAction } as StageAction;
		this.selectedAction = this.associatedActionsList.find(action => action._id === event.id) || null;
		if (this.id) {
			/* if (this.selectedAction?.name === ACTIONS.CHECKLIST_WITH_UPLOAD) {
				this.openAddNewCategoryPopup({ updateStage: true, previousAction });
			} else { */
			this.updateStage();
			// }
		}
	}

	openAddNewCategoryPopup(options?: { updateStage: boolean; previousAction?: StageAction }): void {
		const modalReference = this.modalService.open(StageActionCategoryFormComponent, {
			size: 'lg',
		});
		modalReference.result.then(
			category => {
				this.categories.push(category);
				if (this.stageDetails?._id) {
					if (options?.updateStage) {
						this.updateStage({ withCategories: true });
					} else {
						const categoryPayload = this.getCategoryPayload(category);
						this.stagesBuilderService
							.createStageCategory(this.stageDetails._id, categoryPayload)
							.subscribe(response => {
								category._id = response._id;
								this.toastService.show(
									this.translate.instant('settings.stages_builder.created_successfully'),
									{
										classname: 'bg-success text-light',
										delay: TOAST_DEFAULT_DELAY,
									},
								);
							});
					}
				}
			},
			() => {
				if (this.stageDetails?._id && options?.updateStage) {
					// role back to previous action if the user did not add category
					this.selectedAction = options?.previousAction || null;
					this.form?.patchValue({
						action: this.selectedAction?._id,
					});
				}
			},
		);
	}

	editCategory(categoryToEdit: any): void {
		const modalReference = this.modalService.open(StageActionCategoryFormComponent, {
			size: 'lg',
		});
		modalReference.componentInstance.categoryObject = categoryToEdit;
		modalReference.componentInstance.editMode = true;
		modalReference.result.then(
			category => {
				const index = this.categories.findIndex(cat => {
					return cat._id === categoryToEdit._id;
				});
				if (index > -1) {
					this.categories.splice(index, 1, category);
				}

				if (this.stageDetails?._id) {
					const categoryPayload = this.getCategoryPayload(category);
					this.stagesBuilderService
						.updateStageCategory(this.stageDetails._id, categoryToEdit._id, categoryPayload)
						.subscribe(() => {
							this.toastService.show(
								this.translate.instant('settings.stages_builder.updated_successfully'),
								{
									classname: 'bg-success text-light',
									delay: TOAST_DEFAULT_DELAY,
								},
							);
						});
				}
			},
			() => {},
		);
	}
	deleteCategory(index: number): void {
		this.openDeleteConfirmation(
			this.categories[index].deleted ? this.translate.instant('Restore') : this.translate.instant('Delete'),
			this.categories[index].deleted
				? this.translate.instant('settings.stages_builder.are_you_sure_you_want_to_restore')
				: this.translate.instant('settings.stages_builder.are_you_sure_you_want_to_delete'),
		).result.then(
			() => {
				if (this.stageDetails?._id) {
					// live delete category
					this.stagesBuilderService
						.deleteStageCategory(this.stageDetails._id, this.categories[index]._id)
						.subscribe(() => {
							this.categories.splice(index, 1);

							this.toastService.show(
								this.translate.instant('settings.stages_builder.category_deleted_successfully'),
								{
									classname: 'bg-success text-light',
									delay: TOAST_DEFAULT_DELAY,
								},
							);
						});
				} else {
					this.categories.splice(index, 1);
				}
			},
			() => {},
		);
	}

	getCategoryPayload(category: any): any {
		return {
			name: category.name,
			project_locations: category.selectedProjectLocations?.map((projectLocation: any) => projectLocation.key),
			candidate_nationalities: category.selectedCandidateNationalities?.map(
				(nationality: any) => nationality.key,
			),
			check_list: category.check_list && category.check_list.length ? category.check_list : undefined,
		};
	}

	openAddNewCheckListItem(category: any): void {
		const modalReference = this.modalService.open(StageChecklistItemFormComponent, {
			size: 'lg',
		});
		modalReference.componentInstance.category = category;
		modalReference.result.then(
			cheListItem => {
				category.check_list ? category.check_list.push(cheListItem) : (category.check_list = [cheListItem]);
				if (this.stageDetails?._id) {
					this.stagesBuilderService
						.createStageCategoryItem(this.stageDetails._id, category._id, cheListItem)
						.subscribe(response => {
							cheListItem._id = response._id;
							this.toastService.show(
								this.translate.instant('settings.stages_builder.created_successfully'),
								{
									classname: 'bg-success text-light',
									delay: TOAST_DEFAULT_DELAY,
								},
							);
						});
				}
			},
			() => {},
		);
	}

	editCheckListItem(category: ActionCategory, checkListToEdit: any, index: number): void {
		const modalReference = this.modalService.open(StageChecklistItemFormComponent, {
			size: 'lg',
		});
		modalReference.componentInstance.itemObject = checkListToEdit;
		modalReference.componentInstance.editMode = true;
		modalReference.result.then(
			item => {
				category.check_list?.splice(index, 1, item);
				if (this.stageDetails?._id) {
					this.stagesBuilderService
						.updateStageCategoryItem(this.stageDetails._id, category._id, item._id, item)
						.subscribe(() => {
							this.toastService.show(
								this.translate.instant('settings.stages_builder.updated_successfully'),
								{
									classname: 'bg-success text-light',
									delay: TOAST_DEFAULT_DELAY,
								},
							);
						});
				}
			},
			() => {},
		);
	}
	deleteCheckListItem(category: ActionCategory, index: number): void {
		if (category.check_list) {
			this.openDeleteConfirmation(
				category.check_list[index].deleted
					? this.translate.instant('Restore')
					: this.translate.instant('Delete'),
				category.check_list[index].deleted
					? this.translate.instant('settings.stages_builder.are_you_sure_you_want_to_restore')
					: this.translate.instant('settings.stages_builder.are_you_sure_you_want_to_delete'),
			).result.then(
				() => {
					if (this.stageDetails?._id && category.check_list) {
						// live delete category
						this.stagesBuilderService
							.deleteStageCategoryItem(
								this.stageDetails._id,
								this.categories[index]._id,
								category.check_list[index]._id,
							)
							.subscribe(() => {
								category.check_list?.splice(index, 1);
								if (!category.check_list?.length) {
									// if there is no items in this category, we need to remove that category
									this.categories.splice(index, 1);
								}

								this.toastService.show(
									this.translate.instant(
										'settings.stages_builder.category_item_deleted_successfully',
									),
									{
										classname: 'bg-success text-light',
										delay: TOAST_DEFAULT_DELAY,
									},
								);
							});
					} else {
						category.check_list?.splice(index, 1);
					}
				},
				() => {},
			);
		}
	}

	openDeleteConfirmation(header: string, message: string): NgbModalRef {
		const modalReference = this.modalService.open(ModalComponent);
		modalReference.componentInstance.header = header;
		modalReference.componentInstance.body = message;
		return modalReference;
	}
}
