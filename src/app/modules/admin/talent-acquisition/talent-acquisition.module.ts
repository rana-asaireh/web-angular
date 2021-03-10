import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { TalentAcquisitionRoutingModule } from './talent-acquisition-routing.module';
import { StagesComponent } from './stages/stages.component';

@NgModule({
	declarations: [StagesComponent],
	imports: [CommonModule, TalentAcquisitionRoutingModule],
})
export class TalentAcquisitionModule {}
