import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SimpleInfoCardComponent } from '@shared/components/analytics/simple-info-card/simple-info-card.component';
import { InfoCardListComponent } from '@shared/components/analytics/info-card-list/info-card-list.component';
import { GeoMapComponent } from '@shared/components/analytics/geo-map/geo-map.component';
import { TranslateModule } from '@ngx-translate/core';
import { AnalysisBarsComponent } from '@v2/dashboard-v2/components/shared-analytics/analysis-bars/analysis-bars.component';
import { StairsChartComponent } from '@shared/components/analytics/stairs-chart/stairs-chart.component';
import { CircleProgressBarComponent } from '@shared/components/circle-progress-bar/circle-progress-bar.component';
import { NgbModule, NgbNavModule } from '@ng-bootstrap/ng-bootstrap';
import { BoxesInfoComponent } from '@shared/components/analytics/boxes-info/boxes-info.component';
import { VerticalBarsComponent } from '@shared/components/analytics/vertical-bars/vertical-bars.component';
import { FunnelAnalyticsComponent } from './funnel-analytics/funnel-analytics.component';
import { SharedModule } from '@shared/shared.module';
import { TopWordsSearchComponent } from './top-words-search/top-words-search.component';
import { AnalyticsDetailsModalComponent } from './analytics-details-modal/analytics-details-modal.component';
import { RouterModule } from '@angular/router';

const components = [
	SimpleInfoCardComponent,
	InfoCardListComponent,
	GeoMapComponent,
	BoxesInfoComponent,
	AnalysisBarsComponent,
	StairsChartComponent,
	CircleProgressBarComponent,
];

@NgModule({
	declarations: [
		components,
		VerticalBarsComponent,
		FunnelAnalyticsComponent,
		TopWordsSearchComponent,
		AnalyticsDetailsModalComponent,
	],
	imports: [CommonModule, TranslateModule, NgbModule, NgbNavModule, SharedModule, RouterModule],
	providers: [],
	exports: [components, VerticalBarsComponent, FunnelAnalyticsComponent, TopWordsSearchComponent],
})
export class AnalyticsModule {}
