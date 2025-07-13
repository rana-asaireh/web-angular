import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MaintenanceBannerComponent } from './components/maintenance-banner/maintenance-banner.component';
import { SharedModule } from '@shared/shared.module';
import { HeaderBannerComponent } from './components/header-banner/header-banner.component';

const components = [MaintenanceBannerComponent, HeaderBannerComponent];

@NgModule({
	declarations: components,
	imports: [CommonModule, SharedModule],
	exports: components,
})
export class AlertsModule {}
