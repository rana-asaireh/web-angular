import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { SearchV2Module } from '@v2/search/search-v2.module';
import { ManPowerPlanModule } from 'src/app/modules/admin/man-power-plan/man-power-plan.module';
import { AdvancedSharedApplicantsV2Component } from './components/advanced-shared-applicants-v2/advanced-shared-applicants-v2.component';
import { TalentAcquisitionModule } from 'src/app/modules/admin/talent-acquisition/talent-acquisition.module';

@NgModule({
	declarations: [AdvancedSharedApplicantsV2Component],
	imports: [CommonModule, SearchV2Module, ManPowerPlanModule, SharedModule, NgbModule, TalentAcquisitionModule],
})
export class SharedApplicantsV2Module {}
