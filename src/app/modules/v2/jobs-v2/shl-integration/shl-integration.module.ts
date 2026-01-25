import { NgModule } from '@angular/core';
import { ShlStageComponent } from './shl-stage/shl-stage.component';
import { SharedModule } from '@shared/shared.module';
import { ShlIntegrationItemComponent } from './shl-integration-item/shl-integration-item.component';
import { CommonModule } from '@angular/common';
import { ShlIntegrationItemScoreComponent } from './shl-integration-item-score/shl-integration-item-score.component';

@NgModule({
	declarations: [ShlStageComponent, ShlIntegrationItemComponent, ShlIntegrationItemScoreComponent],
	exports: [ShlStageComponent, ShlIntegrationItemComponent],
	imports: [CommonModule, SharedModule],
})
export class ShlIntegrationModule {}
