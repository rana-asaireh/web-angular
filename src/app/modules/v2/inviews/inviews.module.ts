import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { SharedModule } from '@shared/shared.module';
import { InviewsActionFormComponent } from './inviews-action-form/inviews-action-form.component';
import { InviewsTargetedProfileComponent } from './inviews-targeted-profile/inviews-targeted-profile.component';
import { InviewsSliderViewerComponent } from './inviews-slider-viewer/inviews-slider-viewer.component';
import { InviewsSliderCardComponent } from './inviews-slider-card/inviews-slider-card.component';
import { InviewsSubscriptionHeaderComponent } from './inviews-subscription-header/inviews-subscription-header.component';
import { InviewsRoutingModule } from './inviews-routing.module';
import { InviewsTargetedProfileListComponent } from './inviews-targeted-profile-list/inviews-targeted-profile-list.component';

const components = [
	InviewsActionFormComponent,
	InviewsTargetedProfileComponent,
	InviewsSliderCardComponent,
	InviewsSliderViewerComponent,
	InviewsSubscriptionHeaderComponent,
	InviewsTargetedProfileListComponent,
];
@NgModule({
	declarations: components,
	imports: [CommonModule, RouterModule, SharedModule, InviewsRoutingModule],
	exports: components,
})
export class InviewsModule {}
