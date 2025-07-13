import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { StagesBuilderListComponent } from './stages-builder-list/stages-builder-list.component';
import { StagesBuilderRoutingModule } from './stages-builder-routing.module';
import { SharedModule } from '@shared/shared.module';
import { DndModule } from 'ngx-drag-drop';
import { StageFormComponent } from './stage-form/stage-form.component';
import { ReactiveFormsModule } from '@angular/forms';
import { StageActionCategoryFormComponent } from './stage-form/stage-action-category-form/stage-action-category-form.component';
import { StageChecklistItemFormComponent } from './stage-form/stage-checklist-item-form/stage-checklist-item-form.component';
import { NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import { ChecklistItemCriteriaSectionComponent } from './stage-form/checklist-item-criteria-section/checklist-item-criteria-section.component';
import { StagesTemplatesListComponent } from './stages-templates/stages-templates-list/stages-templates-list.component';
import { StagesTemplatesFormComponent } from './stages-templates/stages-templates-form/stages-templates-form.component';
import { StagesBuilderComponent } from './stages-builder/stages-builder.component';
import { NotificationsStageModalComponent } from './notifications-stage-modal/notifications-stage-modal.component';
import { CustomEmailsChecklistComponent } from './stage-form/custom-emails-checklist/custom-emails-checklist.component';
import { CcStakeholderModule } from '@modules/v2/cc-stakeholder/stakeholder.module';
import { JoiningDateModalComponent } from './joining-date-modal/joining-date-modal.component';
import { WeightedFormComponent } from './stage-form/weighted-form/weighted-form.component';
@NgModule({
	declarations: [
		StagesBuilderListComponent,
		StageFormComponent,
		StageActionCategoryFormComponent,
		StageChecklistItemFormComponent,
		ChecklistItemCriteriaSectionComponent,
		StagesTemplatesListComponent,
		StagesTemplatesFormComponent,
		StagesBuilderComponent,
		NotificationsStageModalComponent,
		CustomEmailsChecklistComponent,
		JoiningDateModalComponent,
		WeightedFormComponent,
	],
	imports: [
		CommonModule,
		StagesBuilderRoutingModule,
		SharedModule,
		DndModule,
		ReactiveFormsModule,
		NgbTooltipModule,
		NgbModule,
		CcStakeholderModule,
	],
})
export class StagesBuilderModule {}
