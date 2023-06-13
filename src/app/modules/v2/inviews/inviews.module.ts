import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { SharedModule } from '@shared/shared.module';
import { InviewsActionFormComponent } from './inviews-action-form/inviews-action-form.component';

const components = [InviewsActionFormComponent];
@NgModule({
	declarations: components,
	imports: [CommonModule, RouterModule, SharedModule],
	exports: components,
})
export class InviewsModule {}
