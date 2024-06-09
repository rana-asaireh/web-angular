import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { JobSubmitV2Component } from './components/job-submit-v2/job-submit-v2.component';
import { SharedModule } from '@shared/shared.module';
import { JobSubmitV2FieldComponent } from './components/job-submit-v2/job-submit-v2-field/job-submit-v2-field.component';
import { JobSubmitV2FieldGroupComponent } from '@v2/jobs-v2/job-submit-v2/components/job-submit-v2/job-submit-v2-field-group/job-submit-v2-field-group.component';
import { JobSubmitBenefitsListV2Component } from './components/job-submit-v2/job-submit-benefits-list-v2/job-submit-benefits-list-v2.component';
import { NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import { JobSubmitV2CompositeComponent } from './components/job-submit-v2/job-submit-v2-composite/job-submit-v2-composite.component';
import { JobSubmitV2FieldLabelAndVisibilityToggleComponent } from './components/job-submit-v2/job-submit-v2-field-label-and-visibility-toggle/job-submit-v2-field-label-and-visibility-toggle.component';
import { NomineeCardComponent } from './components/job-submit-v2/job-submit-v2-composite/nominee-card/nominee-card.component';
import { ManPowerPlanModule } from 'src/app/modules/admin/man-power-plan/man-power-plan.module';

@NgModule({
	declarations: [
		JobSubmitV2Component,
		JobSubmitV2FieldComponent,
		JobSubmitV2FieldGroupComponent,
		JobSubmitBenefitsListV2Component,
		JobSubmitV2CompositeComponent,
		JobSubmitV2FieldLabelAndVisibilityToggleComponent,
		NomineeCardComponent,
	],
	imports: [CommonModule, SharedModule, NgbTooltipModule, ManPowerPlanModule],
})
export class JobSubmitV2Module {}
