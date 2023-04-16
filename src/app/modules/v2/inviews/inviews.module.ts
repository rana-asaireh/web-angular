import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { SharedModule } from '@shared/shared.module';
import { InviewsJobSubmitFormComponent } from './inviews-job-submit-form/inviews-job-submit-form.component';

@NgModule({
	declarations: [InviewsJobSubmitFormComponent],
	imports: [CommonModule, RouterModule, SharedModule],
})
export class InviewsModule {}
