import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { SharedModule } from '@shared/shared.module';
import { SortingCriteriaModalComponent } from './sorting-criteria-modal/sorting-criteria-modal.component';
import { SortingCriteriaViewModalComponent } from './sorting-criteria-view-modal/sorting-criteria-view-modal.component';
import { SortingCriteriaFormComponent } from './sorting-criteria/sorting-criteria-form/sorting-criteria-form.component';

@NgModule({
	declarations: [SortingCriteriaModalComponent, SortingCriteriaFormComponent, SortingCriteriaViewModalComponent],
	exports: [SortingCriteriaModalComponent],
	imports: [CommonModule, TranslateModule, SharedModule],
})
export class SortingCriteriaModule {}
