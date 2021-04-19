import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StagesBuilderListComponent } from './stages-builder-list/stages-builder-list.component';
import { StagesBuilderRoutingModule } from './stages-builder-routing.module';
import { SharedModule } from '@shared/shared.module';
import { DndModule } from 'ngx-drag-drop';

@NgModule({
	declarations: [StagesBuilderListComponent],
	imports: [CommonModule, StagesBuilderRoutingModule, SharedModule, DndModule],
})
export class StagesBuilderModule {}
