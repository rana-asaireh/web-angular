import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedProfileV2Component } from './components/shared-profile-v2/shared-profile-v2.component';
import { SharedModule } from '@shared/shared.module';
import { SearchV2Module } from '@v2/search/search-v2.module';
import { JobsSharedOffersV2Module } from '../jobs-shared-offers/jobs-shared-offers-v2.module';
import { SharedProfileHeaderV2Component } from './components/shared-profile-v2/shared-profile-header-v2/shared-profile-header-v2.component';
import { ProfileV2Module } from '@v2/profile-v2/profile-v2.module';
import { AnalyticsModule } from '@shared/components/analytics/analytics.module';
import { TranslateModule } from '@ngx-translate/core';
import { NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import { SharedCardsModule } from '../interviews/components/cards/cards.module';

@NgModule({
	declarations: [SharedProfileV2Component, SharedProfileHeaderV2Component],
	imports: [
		CommonModule,
		SharedModule,
		SearchV2Module,
		JobsSharedOffersV2Module,
		ProfileV2Module,
		AnalyticsModule,
		TranslateModule,
		NgbTooltipModule,
		SharedCardsModule,
	],
})
export class SharedProfileV2Module {}
