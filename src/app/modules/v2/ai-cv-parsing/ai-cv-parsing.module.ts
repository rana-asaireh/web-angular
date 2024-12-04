import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { FillFormTypeSelectionComponent } from './components/fill-form-type-selection/fill-form-type-selection.component';

@NgModule({
	declarations: [FillFormTypeSelectionComponent],
	imports: [CommonModule, SharedModule],
	exports: [FillFormTypeSelectionComponent],
})
export class AiCvParsingModule {}
