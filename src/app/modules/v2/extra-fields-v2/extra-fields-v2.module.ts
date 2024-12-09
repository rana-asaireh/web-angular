import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ExtraFieldsListComponent } from './components/extra-fields-list/extra-fields-list.component';
import { ExtraFieldsV2RoutingModule } from './extra-fields-v2-routing.module';
import { SharedModule } from '@shared/shared.module';
import { ReactiveFormsModule } from '@angular/forms';
import { ExtraFieldsComponent } from './components/extra-fields/extra-fields.component';
import { ExtraFieldValuesModalComponent } from './components/extra-field-values-modal/extra-field-values-modal.component';
import { ProfileV2Module } from '@v2/profile-v2/profile-v2.module';
import { ExtraFieldFormComponent } from './components/extra-field-form/extra-field-form.component';
import { ExtraFieldSubmissionFormComponent } from './components/extra-field-submission-form/extra-field-submission-form.component';
import { ExtraFieldValueComponent } from './components/extra-field-value/extra-field-value.component';
import { NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';

@NgModule({
	declarations: [
		ExtraFieldsListComponent,
		ExtraFieldsComponent,
		ExtraFieldValuesModalComponent,
		ExtraFieldFormComponent,
		ExtraFieldSubmissionFormComponent,
		ExtraFieldValueComponent,
	],
	imports: [
		CommonModule,
		ExtraFieldsV2RoutingModule,
		SharedModule,
		ReactiveFormsModule,
		ProfileV2Module,
		NgbTooltipModule,
	],
	exports: [
		ExtraFieldsListComponent,
		ExtraFieldValuesModalComponent,
		ExtraFieldSubmissionFormComponent,
		ExtraFieldValueComponent,
	],
})
export class ExtraFieldsV2Module {}
