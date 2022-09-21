import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TalentAcquisitionModule } from '../../admin/talent-acquisition/talent-acquisition.module';
import { SharedModule } from '@shared/shared.module';
import { NgbModule, NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import { SearchSchemaBuilderComponent } from './components/search-schema-builder/search-schema-builder.component';
import { DynamicFiltersV2Component } from './components/dynamic-filters-v2/dynamic-filters-v2.component';
import { TranslateModule } from '@ngx-translate/core';
import { SearchInputComponent } from './components/search-input/search-input.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SearchInputWrapperComponent } from './components/search-input-wrapper/search-input-wrapper.component';
import { CandidateSearchV2Component } from './components/candidate-search-v2/candidate-search-v2.component';
import { CandidatesListV2Component } from './components/candidates-list-v2/candidates-list-v2.component';

@NgModule({
	declarations: [
		CandidateSearchV2Component,
		CandidatesListV2Component,
		SearchSchemaBuilderComponent,
		DynamicFiltersV2Component,
		SearchInputComponent,
		SearchInputWrapperComponent,
	],
	imports: [
		CommonModule,
		FormsModule,
		ReactiveFormsModule,
		TalentAcquisitionModule,
		SharedModule,
		NgbModule,
		TranslateModule,
		NgbTooltipModule,
	],
	exports: [
		SearchSchemaBuilderComponent,
		DynamicFiltersV2Component,
		SearchInputComponent,
		SearchInputWrapperComponent,
	],
})
export class SearchModule {}
