import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TalentAcquisitionModule } from '../../admin/talent-acquisition/talent-acquisition.module';
import { SharedModule } from '@shared/shared.module';
import { NgbModule, NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import { SearchSchemaBuilderComponent } from './components/search-schema-builder/search-schema-builder.component';
import { FiltersV2Component } from './components/filters-v2/filters-v2.component';
import { TranslateModule } from '@ngx-translate/core';
import { SearchInputComponent } from './components/search-input/search-input.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CandidateSearchV2Component } from './components/candidate-search-v2/candidate-search-v2.component';
import { CandidatesListV2Component } from './components/candidates-list-v2/candidates-list-v2.component';
import { FoldersDetailsV2Component } from './components/folders-details-v2/folders-details-v2.component';

@NgModule({
	declarations: [
		CandidateSearchV2Component,
		CandidatesListV2Component,
		SearchSchemaBuilderComponent,
		FiltersV2Component,
		SearchInputComponent,
		FoldersDetailsV2Component,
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
	exports: [FiltersV2Component, SearchInputComponent, SearchSchemaBuilderComponent],
})
export class SearchV2Module {}
