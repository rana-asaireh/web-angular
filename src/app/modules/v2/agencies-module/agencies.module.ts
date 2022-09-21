import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { SearchModule } from '../search/search.module';
import { AgenciesListV2Component } from './components/agencies-list-v2/agencies-list-v2.component';
import { AgencyModule } from '../../agency/agency.module';
import { AgenciesRoutingModule } from './agencies-routing.module';

@NgModule({
	declarations: [AgenciesListV2Component],
	imports: [CommonModule, SearchModule, AgencyModule, SharedModule, NgbModule, AgenciesRoutingModule],
})
export class AgenciesModule {}
