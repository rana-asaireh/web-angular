import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HeaderComponent } from './components/header/header.component';
import { AlertsModule } from '../alerts/alerts.module';
import { SharedModule } from '@shared/shared.module';
import { NgbAlert, NgbModule } from '@ng-bootstrap/ng-bootstrap';

const components = [HeaderComponent];

@NgModule({
	declarations: components,
	imports: [CommonModule, SharedModule, AlertsModule, NgbModule],
	providers: [NgbAlert],
	exports: components,
})
export class HeaderModule {}
