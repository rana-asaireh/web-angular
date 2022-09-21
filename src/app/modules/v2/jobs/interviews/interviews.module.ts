import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { SearchModule } from '../../search/search.module';
import { InterviewsV2Component } from './components/interviews-v2/interviews-v2.component';
import { ManPowerPlanModule } from 'src/app/modules/admin/man-power-plan/man-power-plan.module';

@NgModule({
	declarations: [InterviewsV2Component],
	imports: [CommonModule, SearchModule, ManPowerPlanModule, SharedModule, NgbModule],
})
export class InterviewsModule {}
