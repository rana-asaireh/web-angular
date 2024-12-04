import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { JobVacancyRequisitionComponent } from './components/job-vacancy-requisition/job-vacancy-requisition.component';
import { JobSettingsRoutingModule } from './job-settings-routing.module';
import { RequisitionSettingsV2Module } from '@v2/requisition-settings-v2/requisition-settings-v2.module';
import { JobVacancyRequisitionSubmitComponent } from './components/job-vacancy-requisition-submit/job-vacancy-requisition-submit.component';

@NgModule({
	declarations: [JobVacancyRequisitionComponent, JobVacancyRequisitionSubmitComponent],
	imports: [CommonModule, SharedModule, JobSettingsRoutingModule, RequisitionSettingsV2Module],
})
export class JobSettingsModule {}
