import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SortingCriteriaRoutingModule } from './sorting-criteria-routing.module';
import { SortingCriteriaComponent } from './sorting-criteria/sorting-criteria.component';
import { SortingCriteriaFormComponent } from './sorting-criteria/sorting-criteria-form/sorting-criteria-form.component';
import { TranslateModule } from '@ngx-translate/core';
import { SharedModule } from '@shared/shared.module';
import { SortingCriteriaModalComponent } from './sorting-criteria-modal/sorting-criteria-modal.component';
import { SortingCriteriaViewModalComponent } from './sorting-criteria-view-modal/sorting-criteria-view-modal.component';

@NgModule({
	declarations: [
		SortingCriteriaComponent,
		SortingCriteriaFormComponent,
		SortingCriteriaModalComponent,
		SortingCriteriaViewModalComponent,
	],
	exports: [SortingCriteriaModalComponent],
	imports: [CommonModule, SortingCriteriaRoutingModule, TranslateModule, SharedModule],
})
export class SortingCriteriaModule {}
