import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StagesBuilderListComponent } from './stages-builder-list/stages-builder-list.component';
import { StagesBuilderRoutingModule } from './stages-builder-routing.module';
import { SharedModule } from '@shared/shared.module';
import { DndModule } from 'ngx-drag-drop';
import { StageFormComponent } from './stage-form/stage-form.component';
import { ReactiveFormsModule } from '@angular/forms';
import { StageActionCategoryFormComponent } from './stage-form/stage-action-category-form/stage-action-category-form.component';
import { StageActionCategoryItemFormComponent } from './stage-form/stage-action-category-item-form/stage-action-category-item-form.component';
import { StageChecklistItemFormComponent } from './stage-form/stage-checklist-item-form/stage-checklist-item-form.component';

@NgModule({
	declarations: [
		StagesBuilderListComponent,
		StageFormComponent,
		StageActionCategoryFormComponent,
		StageActionCategoryItemFormComponent,
		StageChecklistItemFormComponent,
	],
	imports: [CommonModule, StagesBuilderRoutingModule, SharedModule, DndModule, ReactiveFormsModule],
})
export class StagesBuilderModule {}
