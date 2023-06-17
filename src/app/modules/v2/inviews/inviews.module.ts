import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { SharedModule } from '@shared/shared.module';
import { InviewsActionFormComponent } from './inviews-action-form/inviews-action-form.component';
import { InviewsJobsModalComponent } from './inviews-jobs-modal/inviews-jobs-modal.component';
import { InviewsSliderViewerComponent } from './inviews-slider-viewer/inviews-slider-viewer.component';
import { InviewsSliderCardComponent } from './inviews-slider-card/inviews-slider-card.component';
import { InviewsSubscriptionHeaderComponent } from './inviews-subscription-header/inviews-subscription-header.component';
import { InviewsPreviewReportModalComponent } from './inviews-preview-report-modal/inviews-preview-report-modal.component';

const components = [
	InviewsActionFormComponent,
	InviewsJobsModalComponent,
	InviewsSliderCardComponent,
	InviewsSliderViewerComponent,
	InviewsSubscriptionHeaderComponent,
	InviewsPreviewReportModalComponent,
];
@NgModule({
	declarations: components,
	imports: [CommonModule, RouterModule, SharedModule],
	exports: components,
})
export class InviewsModule {}
