import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DropdownValuesComponent } from './dropdown-values.component';
import { Routes, RouterModule } from '@angular/router';
import { SharedModule } from 'src/app/shared/shared.module';
import { JobSeekerModule } from './job-seeker/job-seeker.module';

@NgModule({
	declarations: [DropdownValuesComponent],
	imports: [CommonModule, RouterModule, SharedModule, JobSeekerModule],
})
export class DropdownValuesModule {}
