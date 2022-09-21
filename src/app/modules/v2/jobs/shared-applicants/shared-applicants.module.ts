import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { SearchModule } from '../../search/search.module';
import { ManPowerPlanModule } from 'src/app/modules/admin/man-power-plan/man-power-plan.module';
import { SharedApplicantsComponent } from './components/shared-applicants/shared-applicants.component';
import { TalentAcquisitionModule } from 'src/app/modules/admin/talent-acquisition/talent-acquisition.module';

@NgModule({
	declarations: [SharedApplicantsComponent],
	imports: [CommonModule, SearchModule, ManPowerPlanModule, SharedModule, NgbModule, TalentAcquisitionModule],
})
export class SharedApplicantsModule {}
