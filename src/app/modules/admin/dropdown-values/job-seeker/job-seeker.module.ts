import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { JobSeekerComponent } from './job-seeker.component';
import { RouterModule } from '@angular/router';
import { SharedModule } from 'src/app/shared/shared.module';
import { SectorsComponent } from './sectors/sectors.component';

@NgModule({
	declarations: [JobSeekerComponent, SectorsComponent],
	imports: [CommonModule, RouterModule, SharedModule],
})
export class JobSeekerModule {}
