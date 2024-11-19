import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { RouterModule } from '@angular/router';
import { FillFormTypeSelectionComponent } from './components/fill-form-type-selection/fill-form-type-selection.component';

@NgModule({
	declarations: [FillFormTypeSelectionComponent],
	imports: [CommonModule, SharedModule, NgbModule, RouterModule],
	exports: [FillFormTypeSelectionComponent],
})
export class AiCvParsingModule {}
