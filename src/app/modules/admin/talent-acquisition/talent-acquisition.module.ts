import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { TalentAcquisitionRoutingModule } from './talent-acquisition-routing.module';
import { StagesComponent } from './stages/stages.component';
import { StagesListComponent } from './stages/stages-list/stages-list.component';
import { SharedModule } from '@shared/shared.module';

@NgModule({
	declarations: [StagesComponent, StagesListComponent],
	imports: [CommonModule, TalentAcquisitionRoutingModule, SharedModule],
})
export class TalentAcquisitionModule {}
