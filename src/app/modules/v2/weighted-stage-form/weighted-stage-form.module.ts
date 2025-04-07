import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WeightedStageCriteriaFieldsModalComponent } from '@v2/weighted-stage-form/components/weighted-stage-criteria-fields-modal/weighted-stage-criteria-fields-modal.component';
import { SharedModule } from '@shared/shared.module';

@NgModule({
	declarations: [WeightedStageCriteriaFieldsModalComponent],
	imports: [CommonModule, SharedModule],
	exports: [WeightedStageCriteriaFieldsModalComponent],
})
export class WeightedStageFormModule {}
