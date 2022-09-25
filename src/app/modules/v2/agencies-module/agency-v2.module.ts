import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { SearchV2Module } from '@v2/search/search-v2.module';
import { AgenciesListV2Component } from './components/agencies-list-v2/agencies-list-v2.component';
import { AgencyModule } from '../../agency/agency.module';

@NgModule({
	declarations: [AgenciesListV2Component],
	imports: [CommonModule, SearchV2Module, AgencyModule, SharedModule, NgbModule],
})
export class AgencyV2Module {}
