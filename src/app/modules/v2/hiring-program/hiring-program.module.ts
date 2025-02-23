import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { HiringProgramRoutingModule } from './hiring-program-routing.module';
import { HiringProgramListComponent } from './components/hiring-program-list/hiring-program-list.component';
import { HiringProgramComponent } from './components/hiring-program/hiring-program.component';
import { SharedModule } from '@shared/shared.module';
import { CandidateFormulaHiringProgramComponent } from './components/candidate-formula-hiring-program/candidate-formula-hiring-program.component';

@NgModule({
	declarations: [HiringProgramListComponent, HiringProgramComponent, CandidateFormulaHiringProgramComponent],
	imports: [CommonModule, SharedModule, HiringProgramRoutingModule],
})
export class HiringProgramModule {}
