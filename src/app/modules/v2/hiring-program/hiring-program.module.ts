import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { HiringProgramRoutingModule } from './hiring-program-routing.module';
import { HiringProgramListComponent } from './components/hiring-program-list/hiring-program-list.component';
import { SharedModule } from '@shared/shared.module';
import { HiringProgramFormComponent } from './components/hiring-program-form/hiring-program-form.component';
import { HiringProgramFormulaFormComponent } from './components/hiring-program-formula-form/hiring-program-formula-form.component';
import { HiringProgramCompareFromJobPostComponent } from './components/hiring-program-compare-from-job-post/hiring-program-compare-from-job-post.component';
import { SafeHtmlPipe } from '@shared/pipes/safe-html.pipe';

const components = [
	HiringProgramListComponent,
	HiringProgramFormComponent,
	HiringProgramFormulaFormComponent,
	HiringProgramCompareFromJobPostComponent,
];

@NgModule({
	declarations: components,
	imports: [CommonModule, SharedModule, HiringProgramRoutingModule],
	providers: [SafeHtmlPipe],
})
export class HiringProgramModule {}
