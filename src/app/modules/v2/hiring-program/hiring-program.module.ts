import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { HiringProgramRoutingModule } from './hiring-program-routing.module';
import { HiringProgramListComponent } from './components/hiring-program-list/hiring-program-list.component';
import { SharedModule } from '@shared/shared.module';
import { HiringProgramFormComponent } from './components/hiring-program-form/hiring-program-form.component';
import { HiringProgramFormulaFormComponent } from './components/hiring-program-formula-form/hiring-program-formula-form.component';

@NgModule({
	declarations: [HiringProgramListComponent, HiringProgramFormComponent, HiringProgramFormulaFormComponent],
	imports: [CommonModule, SharedModule, HiringProgramRoutingModule],
})
export class HiringProgramModule {}
