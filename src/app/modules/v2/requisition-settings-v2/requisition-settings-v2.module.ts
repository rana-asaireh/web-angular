import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RequisitionSettingsComponent } from './components/requisition-settings/requisition-settings.component';
import { SharedModule } from '@shared/shared.module';
import { RequisitionCardComponent } from './components/requisition-settings/requisition-card/requisition-card.component';
import { RequisitionSubmitComponent } from './components/requisition-submit/requisition-submit.component';
import { ReactiveFormsModule } from '@angular/forms';
import { ApproversFormComponent } from './components/approvers-form/approvers-form.component';
import { UpdateRequisitionApproversModalComponent } from './components/update-requisition-approvers-modal/update-requisition-approvers-modal.component';

@NgModule({
	declarations: [
		RequisitionSettingsComponent,
		RequisitionCardComponent,
		RequisitionSubmitComponent,
		ApproversFormComponent,
		UpdateRequisitionApproversModalComponent,
	],
	exports: [RequisitionSettingsComponent, RequisitionSubmitComponent],
	imports: [CommonModule, SharedModule, ReactiveFormsModule],
})
export class RequisitionSettingsV2Module {}
