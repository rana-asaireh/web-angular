import { NgModule } from '@angular/core';
import { DashBoardInfoCardComponent } from './info-card/dashboard-info-card.component';
import { VersusBarComponent } from './versus-bar/versus-bar.component';
import { InfoWithIconComponent } from './info-with-icon/info-with-icon.component';
import { GradientBarComponent } from './gradient-bar/gradient-bar.component';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';

@NgModule({
	declarations: [DashBoardInfoCardComponent, VersusBarComponent, InfoWithIconComponent, GradientBarComponent],
	exports: [DashBoardInfoCardComponent, VersusBarComponent, InfoWithIconComponent, GradientBarComponent],
	imports: [CommonModule, SharedModule],
})
export class SharedAnalyticsModule {}
