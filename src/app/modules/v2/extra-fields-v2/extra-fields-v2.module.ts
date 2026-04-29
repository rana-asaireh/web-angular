import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReactiveFormsModule } from '@angular/forms';
import { ExtraFieldValuesModalComponent } from './components/extra-field-values-modal/extra-field-values-modal.component';
import { ProfileV2Module } from '@v2/profile-v2/profile-v2.module';
import { ExtraFieldValueComponent } from './components/extra-field-value/extra-field-value.component';
import { NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';

@NgModule({
	declarations: [ExtraFieldValuesModalComponent, ExtraFieldValueComponent],
	imports: [CommonModule, SharedModule, ReactiveFormsModule, ProfileV2Module, NgbTooltipModule],
	exports: [ExtraFieldValuesModalComponent, ExtraFieldValueComponent],
})
export class ExtraFieldsV2Module {}
