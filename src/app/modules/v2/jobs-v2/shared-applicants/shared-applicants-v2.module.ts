import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { SearchV2Module } from '@v2/search/search-v2.module';
import { ManPowerPlanModule } from 'src/app/modules/admin/man-power-plan/man-power-plan.module';
import { SharedApplicantsV2Component } from './components/shared-applicants-v2/shared-applicants-v2.component';
import { TalentAcquisitionModule } from 'src/app/modules/admin/talent-acquisition/talent-acquisition.module';

@NgModule({
	declarations: [SharedApplicantsV2Component],
	imports: [CommonModule, SearchV2Module, ManPowerPlanModule, SharedModule, NgbModule, TalentAcquisitionModule],
})
export class SharedApplicantsV2Module {}
