import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ExtraFieldsListComponent } from './components/extra-fields-list/extra-fields-list.component';
import { ExtraFieldsRoutingModule } from './extra-fields-routing.module';
import { SharedModule } from '@shared/shared.module';
import { ReactiveFormsModule } from '@angular/forms';
import { ExtraFieldsComponent } from './components/extra-fields/extra-fields.component';
import { ExtraFieldModalComponent } from './components/extra-field-modal/extra-field-modal.component';
import { ExtraFieldValuesModalComponent } from './components/extra-field-values-modal/extra-field-values-modal.component';
import { ProfileV2Module } from '@v2/profile-v2/profile-v2.module';

@NgModule({
	declarations: [
		ExtraFieldsListComponent,
		ExtraFieldsComponent,
		ExtraFieldModalComponent,
		ExtraFieldValuesModalComponent,
	],
	imports: [CommonModule, ExtraFieldsRoutingModule, SharedModule, ReactiveFormsModule, ProfileV2Module],
	exports: [ExtraFieldsListComponent, ExtraFieldValuesModalComponent],
})
export class ExtraFieldsModule {}
